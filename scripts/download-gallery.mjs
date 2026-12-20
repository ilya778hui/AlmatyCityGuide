import { mkdir, writeFile } from 'node:fs/promises';

const UA = 'AlmatyCityGuide/1.0 (student project)';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Название места -> [имя файла, поисковый запрос в Wikipedia]
const places = {
  'Медеу': ['medeu', 'Medeu skating rink Almaty'],
  'Шымбулак': ['shymbulak', 'Shymbulak ski resort'],
  'Кок-Тобе': ['koktobe', 'Kok Tobe Almaty'],
  'Арбат (Жибек Жолы)': ['arbat', 'Panfilov Street Almaty pedestrian'],
  'Зелёный базар': ['greenbazaar', 'Green Bazaar Almaty'],
  'Вознесенский собор': ['cathedral', 'Zenkov Cathedral Almaty'],
  'Большое Алматинское озеро': ['bao', 'Big Almaty Lake'],
  'Музей искусств имени Кастеева': ['kasteev', 'Kasteyev State Museum of Arts Almaty'],
  'Центральный парк имени Горького': ['gorky', 'Central Park of Culture and Leisure Almaty'],
};

const MAX_PHOTOS = 4;

// Запрос к Wikipedia с паузой и повторами при лимите
async function wiki(params) {
  const api = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams(params);
  for (let attempt = 1; attempt <= 6; attempt++) {
    await sleep(1500);
    const res = await fetch(api, { headers: { 'User-Agent': UA } });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      console.log('  Лимит запросов, ждём 20 секунд...');
      await sleep(20000);
    }
  }
  throw new Error('Wikipedia не отвечает, повторите позже');
}

// Скачивание картинки с паузой и повторами при лимите
async function download(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    await sleep(1000);
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) {
      return Buffer.from(await res.arrayBuffer());
    }
    if (res.status === 429) {
      console.log('  Лимит на картинки, ждём 20 секунд...');
      await sleep(20000);
      continue;
    }
    return null;
  }
  return null;
}

async function findTitle(query) {
  const data = await wiki({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: '5',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '960',
  });
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => a.index - b.index);
  const hit = pages.find((p) => p.thumbnail?.source) ?? pages[0];
  return hit ? hit.title : null;
}

async function findImages(title) {
  const data = await wiki({
    action: 'query',
    format: 'json',
    generator: 'images',
    titles: title,
    gimlimit: '50',
    prop: 'imageinfo',
    iiprop: 'url|mime',
    iiurlwidth: '960',
  });
  const bad = /flag|logo|map|icon|symbol|coat|locator|commons|wikidata|blank|emblem|panorama/i;
  return Object.values(data.query?.pages ?? {})
    .filter((p) => p.imageinfo?.[0]?.mime === 'image/jpeg' && !bad.test(p.title))
    .map((p) => p.imageinfo[0].thumburl)
    .filter(Boolean)
    .slice(0, MAX_PHOTOS);
}

await mkdir('assets/places', { recursive: true });

const result = {};

for (const [name, [slug, query]] of Object.entries(places)) {
  const title = await findTitle(query);
  const urls = title ? await findImages(title) : [];
  const files = [];

  for (const url of urls) {
    const buffer = await download(url);
    if (!buffer) continue;
    const file = `${slug}-${files.length + 1}.jpg`;
    await writeFile(`assets/places/${file}`, buffer);
    files.push(file);
  }

  result[name] = files;
  console.log(name, '| страница:', title, '| фото:', files.length);
}

const body = Object.entries(result)
  .filter(([, files]) => files.length > 0)
  .map(
    ([name, files]) =>
      `  '${name}': [\n` +
      files.map((f) => `    require('../../assets/places/${f}'),`).join('\n') +
      `\n  ],`
  )
  .join('\n');

const source = `import type { ImageSourcePropType } from 'react-native';

// Файл создан скриптом scripts/download-gallery.mjs
const gallery: Record<string, ImageSourcePropType[]> = {
${body}
};

export function getGallery(name: string): ImageSourcePropType[] {
  return gallery[name] ?? [];
}
`;

await writeFile('src/services/placeGallery.ts', source);
console.log('Создан src/services/placeGallery.ts');