import type { ImageSourcePropType } from 'react-native';

// Файл создан скриптом scripts/download-gallery.mjs
const gallery: Record<string, ImageSourcePropType[]> = {
  'Медеу': [
    require('../../assets/places/medeu-1.jpg'),
    require('../../assets/places/medeu-2.jpg'),
    require('../../assets/places/medeu-3.jpg'),
    require('../../assets/places/medeu-4.jpg'),
  ],
  'Шымбулак': [
    require('../../assets/places/shymbulak-1.jpg'),
    require('../../assets/places/shymbulak-2.jpg'),
    require('../../assets/places/shymbulak-3.jpg'),
    require('../../assets/places/shymbulak-4.jpg'),
  ],
  'Кок-Тобе': [
    require('../../assets/places/koktobe-1.jpg'),
    require('../../assets/places/koktobe-2.jpg'),
    require('../../assets/places/koktobe-3.jpg'),
    require('../../assets/places/koktobe-4.jpg'),
  ],
  'Арбат (Жибек Жолы)': [
    require('../../assets/places/arbat-1.jpg'),
    require('../../assets/places/arbat-2.jpg'),
  ],
  'Зелёный базар': [
    require('../../assets/places/greenbazaar-1.jpg'),
    require('../../assets/places/greenbazaar-2.jpg'),
    require('../../assets/places/greenbazaar-3.jpg'),
    require('../../assets/places/greenbazaar-4.jpg'),
  ],
  'Вознесенский собор': [
    require('../../assets/places/cathedral-1.jpg'),
    require('../../assets/places/cathedral-2.jpg'),
    require('../../assets/places/cathedral-3.jpg'),
    require('../../assets/places/cathedral-4.jpg'),
  ],
  'Большое Алматинское озеро': [
    require('../../assets/places/bao-1.jpg'),
  ],
  'Музей искусств имени Кастеева': [
    require('../../assets/places/kasteev-1.jpg'),
    require('../../assets/places/kasteev-2.jpg'),
    require('../../assets/places/kasteev-3.jpg'),
    require('../../assets/places/kasteev-4.jpg'),
  ],
  'Центральный парк имени Горького': [
    require('../../assets/places/gorky-1.jpg'),
    require('../../assets/places/gorky-2.jpg'),
    require('../../assets/places/gorky-3.jpg'),
  ],
};

export function getGallery(name: string): ImageSourcePropType[] {
  return gallery[name] ?? [];
}
