const base = process.argv[2];
if (!base) {
  console.error('Использование: node scripts/seed.mjs <BASE_URL>');
  process.exit(1);
}

const url = `${base.replace(/\/$/, '')}/places`;

const places = [
  {
    name: 'Медеу',
    description: 'Высокогорный каток и популярное место отдыха в горах над Алматы.',
    category: 'nature',
    rating: 4.8,
    latitude: 43.1572,
    longitude: 77.0586,
    address: 'Медеуский район, урочище Медеу',
    imageUrl: 'https://picsum.photos/seed/medeu/800/500',
  },
  {
    name: 'Шымбулак',
    description: 'Горнолыжный курорт, канатная дорога и видовые площадки.',
    category: 'nature',
    rating: 4.7,
    latitude: 43.1275,
    longitude: 77.0814,
    address: 'Медеуский район, горнолыжный курорт Шымбулак',
    imageUrl: 'https://picsum.photos/seed/shymbulak/800/500',
  },
  {
    name: 'Кок-Тобе',
    description: 'Холм с канатной дорогой, смотровой площадкой и парком развлечений.',
    category: 'entertainment',
    rating: 4.6,
    latitude: 43.2322,
    longitude: 76.9758,
    address: 'Медеуский район, Кок-Тобе',
    imageUrl: 'https://picsum.photos/seed/koktobe/800/500',
  },
  {
    name: 'Арбат (Жибек Жолы)',
    description: 'Пешеходная улица с кафе, сувенирами и уличными артистами.',
    category: 'entertainment',
    rating: 4.4,
    latitude: 43.2589,
    longitude: 76.9444,
    address: 'ул. Жибек Жолы, Алматы',
    imageUrl: 'https://picsum.photos/seed/arbat/800/500',
  },
  {
    name: 'Зелёный базар',
    description: 'Главный городской рынок: фрукты, специи, мясо и местные деликатесы.',
    category: 'food',
    rating: 4.5,
    latitude: 43.2634,
    longitude: 76.957,
    address: 'ул. Жибек Жолы 53, Алматы',
    imageUrl: 'https://picsum.photos/seed/greenbazaar/800/500',
  },
  {
    name: 'Вознесенский собор',
    description: 'Деревянный православный собор начала XX века в парке Панфиловцев.',
    category: 'culture',
    rating: 4.7,
    latitude: 43.2593,
    longitude: 76.9556,
    address: 'Парк 28 гвардейцев-панфиловцев, Алматы',
    imageUrl: 'https://picsum.photos/seed/cathedral/800/500',
  },
  {
    name: 'Большое Алматинское озеро',
    description: 'Высокогорное бирюзовое озеро, популярное для прогулок и фото.',
    category: 'nature',
    rating: 4.9,
    latitude: 43.0505,
    longitude: 76.9843,
    address: 'Ущелье Большая Алматинка',
    imageUrl: 'https://picsum.photos/seed/bao/800/500',
  },
  {
    name: 'Музей искусств имени Кастеева',
    description: 'Главный музей изобразительного искусства Казахстана.',
    category: 'culture',
    rating: 4.5,
    latitude: 43.2557,
    longitude: 76.9515,
    address: 'ул. Сатпаева 30а, Алматы',
    imageUrl: 'https://picsum.photos/seed/kasteev/800/500',
  },
  {
    name: 'Центральный парк имени Горького',
    description: 'Городской парк с аллеями, аттракционами и озером.',
    category: 'entertainment',
    rating: 4.3,
    latitude: 43.2386,
    longitude: 76.9644,
    address: 'ул. Тимирязева, Алматы',
    imageUrl: 'https://picsum.photos/seed/gorky/800/500',
  },
];

async function main() {
  const existingRes = await fetch(url);
  if (!existingRes.ok) {
    throw new Error(`GET ${url} -> ${existingRes.status}. Проверьте адрес и имя ресурса places.`);
  }
  const existing = await existingRes.json();

  for (const item of existing) {
    await fetch(`${url}/${item.id}`, { method: 'DELETE' });
  }
  console.log(`Удалено старых записей: ${existing.length}`);

  for (const place of places) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(place),
    });
    console.log(res.status, place.name);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});