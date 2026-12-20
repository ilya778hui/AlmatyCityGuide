const base = process.argv[2];
if (!base) {
  console.error('Использование: node scripts/update-images.mjs <BASE_URL>');
  process.exit(1);
}

const url = `${base.replace(/\/$/, '')}/places`;

// Название в MockAPI -> поисковый запрос в Wikipedia
const queries = {
  'Медеу': 'Medeu skating rink Almaty',
  'Шымбулак': 'Shymbulak ski resort',
  'Кок-Тобе': 'Kok Tobe Almaty',
  'Арбат (Жибек Жолы)': 'Panfilov Street Almaty pedestrian',
  'Зелёный базар': 'Green Bazaar Almaty',
  'Вознесенский собор': 'Zenkov Cathedral Almaty',
  'Большое Алматинское озеро': 'Big Almaty Lake',
  'Музей искусств имени Кастеева': 'Kasteyev State Museum of Arts Almaty',
  'Центральный парк имени Горького': 'Central Park of Culture and Leisure Almaty',
};

async function findImage(query) {
  const api =
    'https://en.wikipedia.org/w/api.php?' +
    new URLSearchParams({
      action: 'query',
      format: 'json',
      generator: 'search',
      gsrsearch: query,
      gsrlimit: '5',
      prop: 'pageimages',
      piprop: 'thumbnail',
      pithumbsize: '960',    
    });

  const res = await fetch(api, {
    headers: { 'User-Agent': 'AlmatyCityGuide/1.0 (student project)' },
  });
  const data = await res.json();
  const pages = Object.values(data.query?.pages ?? {}).sort(
    (a, b) => a.index - b.index
  );
  const hit = pages.find((p) => p.thumbnail?.source);
  return hit ? { url: hit.thumbnail.source, title: hit.title } : null;
}

async function main() {
  const listRes = await fetch(url);
  if (!listRes.ok) throw new Error(`GET ${url} -> ${listRes.status}`);
  const items = await listRes.json();

  for (const item of items) {
    const query = queries[item.name];
    if (!query) {
      console.log('Пропуск (нет запроса):', item.name);
      continue;
    }

    const image = await findImage(query);
    if (!image) {
      console.log('Фото не найдено:', item.name);
      continue;
    }

    const res = await fetch(`${url}/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, imageUrl: image.url }),
    });
    console.log(res.status, item.name, '<-', image.title);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});