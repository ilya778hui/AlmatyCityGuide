import type { ImageSourcePropType } from 'react-native';
import type { Place } from '../types';

// Файл создан скриптом scripts/download-images.mjs
const localImages: Record<string, ImageSourcePropType> = {
  'Медеу': require('../../assets/places/medeu.jpg'),
  'Шымбулак': require('../../assets/places/shymbulak.jpg'),
  'Кок-Тобе': require('../../assets/places/koktobe.jpg'),
  'Арбат (Жибек Жолы)': require('../../assets/places/arbat.jpg'),
  'Зелёный базар': require('../../assets/places/greenbazaar.jpg'),
  'Вознесенский собор': require('../../assets/places/cathedral.jpg'),
  'Большое Алматинское озеро': require('../../assets/places/bao.jpg'),
  'Музей искусств имени Кастеева': require('../../assets/places/kasteev.jpg'),
  'Центральный парк имени Горького': require('../../assets/places/gorky.jpg'),
};

export function getPlaceImage(place: Place): ImageSourcePropType {
  return localImages[place.name] ?? { uri: place.imageUrl };
}
