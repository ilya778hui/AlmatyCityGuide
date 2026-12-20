import { mkdir, writeFile } from 'node:fs/promises';

const base = process.argv[2];
if (!base) {
  console.error('Использование: node scripts/download-images.mjs <BASE_URL>');
  process.exit(1);
}

const url = `${base.replace(/\/$/, '')}/places`;
const UA = 'AlmatyCityGuide/1.0 (student project)';

// Название места -> имя файла
const slugs = {
  'Медеу': 'medeu',
  'Шымбулак': 'shymbulak',
  'Кок-Тобе': 'koktobe',
  'Арбат (Жибек Жолы)': 'arbat',
  'Зелёный базар': 'greenbazaar',
  'Вознесенский собор': 'cathedral',
  'Большое Алматинское озеро': 'bao',
  'Музей искусств имени Кастеева': 'kasteev',
  'Центральный парк имени Горького': 'gorky',
};

await mkdir('assets/places', { recursive: true });

const listRes = await fetch(url);
if (!listRes.ok) throw new Error(`GET ${url} -> ${listRes.status}`);
const items = await listRes.json();

const saved = [];

for (const item of items) {
  const slug = slugs[item.name];
  if (!slug) {
    console.log('Пропуск:', item.name);
    continue;
  }

  const res = await fetch(item.imageUrl, { headers: { 'User-Agent': UA } });
  if (!res.ok) {
    console.log(res.status, 'не скачалось:', item.name);
    continue;
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(`assets/places/${slug}.jpg`, buffer);
  saved.push({ name: item.name, slug });
  console.log('OK', item.name, Math.round(buffer.length / 1024) + ' КБ');
}

// Генерируем файл с картой "название -> локальное фото"
const lines = saved
  .map((s) => `  '${s.name}': require('../../assets/places/${s.slug}.jpg'),`)
  .join('\n');

const source = `import type { ImageSourcePropType } from 'react-native';
import type { Place } from '../types';

// Файл создан скриптом scripts/download-images.mjs
const localImages: Record<string, ImageSourcePropType> = {
${lines}
};

export function getPlaceImage(place: Place): ImageSourcePropType {
  return localImages[place.name] ?? { uri: place.imageUrl };
}
`;

await writeFile('src/services/placeImages.ts', source);
console.log('Создан src/services/placeImages.ts, фото:', saved.length);