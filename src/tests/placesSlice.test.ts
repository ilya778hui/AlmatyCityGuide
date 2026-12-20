import placesReducer, { fetchPlaces, initialState } from '../store/placesSlice';
import type { Place } from '../types';

const place: Place = {
  id: '1',
  name: 'Медеу',
  description: 'Каток',
  category: 'nature',
  rating: 4.8,
  latitude: 43.1572,
  longitude: 77.0586,
  address: 'Медеу',
  imageUrl: '',
};

describe('placesSlice', () => {
  it('pending: включает состояние загрузки', () => {
    const state = placesReducer(initialState, fetchPlaces.pending('req-1'));
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('fulfilled: сохраняет места и ставит succeeded', () => {
    const state = placesReducer(initialState, fetchPlaces.fulfilled([place], 'req-1'));
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual([place]);
  });

  it('rejected: сохраняет текст ошибки и ставит failed', () => {
    const state = placesReducer(
      initialState,
      fetchPlaces.rejected(null, 'req-1', undefined, 'Ошибка сервера: 500')
    );
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Ошибка сервера: 500');
  });
});