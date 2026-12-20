import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadProfile, loadRoute, saveProfile, saveRoute } from '../services/storage';
import type { Place } from '../types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const place: Place = {
  id: '1',
  name: 'Шымбулак',
  description: 'Курорт',
  category: 'nature',
  rating: 4.7,
  latitude: 43.1275,
  longitude: 77.0814,
  address: 'Шымбулак',
  imageUrl: '',
};

describe('storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('сохраняет и загружает маршрут', async () => {
    await saveRoute({ places: [place], sortByRating: true });
    const loaded = await loadRoute();
    expect(loaded).toEqual({ places: [place], sortByRating: true });
  });

  it('возвращает null, если данных ещё нет', async () => {
    expect(await loadRoute()).toBeNull();
    expect(await loadProfile()).toBeNull();
  });

  it('возвращает null при повреждённых данных', async () => {
    await AsyncStorage.setItem('almaty_guide_route_v1', '{сломанный json');
    expect(await loadRoute()).toBeNull();
  });

  it('сохраняет и загружает профиль', async () => {
    await saveProfile({ name: 'Илья' });
    expect(await loadProfile()).toEqual({ name: 'Илья' });
  });
});