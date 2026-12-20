import routeReducer, {
  addPlace,
  clearRoute,
  hydrateRoute,
  initialState,
  removePlace,
  selectRoutePlaces,
  toggleSortByRating,
} from '../store/routeSlice';
import type { RootState } from '../store';
import type { Place } from '../types';

const makePlace = (id: string, rating: number): Place => ({
  id,
  name: `Место ${id}`,
  description: 'Описание',
  category: 'nature',
  rating,
  latitude: 43.2,
  longitude: 76.9,
  address: 'Алматы',
  imageUrl: '',
});

describe('routeSlice', () => {
  it('добавляет место в маршрут', () => {
    const state = routeReducer(initialState, addPlace(makePlace('1', 4.5)));
    expect(state.places).toHaveLength(1);
    expect(state.places[0].id).toBe('1');
  });

  it('не добавляет одно и то же место дважды', () => {
    const place = makePlace('1', 4.5);
    let state = routeReducer(initialState, addPlace(place));
    state = routeReducer(state, addPlace(place));
    expect(state.places).toHaveLength(1);
  });

  it('удаляет место по id', () => {
    let state = routeReducer(initialState, addPlace(makePlace('1', 4.5)));
    state = routeReducer(state, addPlace(makePlace('2', 4.0)));
    state = routeReducer(state, removePlace('1'));
    expect(state.places.map((p) => p.id)).toEqual(['2']);
  });

  it('очищает маршрут', () => {
    let state = routeReducer(initialState, addPlace(makePlace('1', 4.5)));
    state = routeReducer(state, clearRoute());
    expect(state.places).toHaveLength(0);
  });

  it('восстанавливает сохранённое состояние (hydrateRoute)', () => {
    const saved = { places: [makePlace('7', 4.9)], sortByRating: true };
    const state = routeReducer(initialState, hydrateRoute(saved));
    expect(state.places).toHaveLength(1);
    expect(state.sortByRating).toBe(true);
  });

  it('селектор сортирует по рейтингу и не меняет исходный порядок', () => {
    let state = routeReducer(initialState, addPlace(makePlace('a', 4.1)));
    state = routeReducer(state, addPlace(makePlace('b', 4.9)));
    state = routeReducer(state, addPlace(makePlace('c', 4.5)));

    const unsorted = selectRoutePlaces({ route: state } as RootState);
    expect(unsorted.map((p) => p.id)).toEqual(['a', 'b', 'c']);

    state = routeReducer(state, toggleSortByRating());
    const sorted = selectRoutePlaces({ route: state } as RootState);
    expect(sorted.map((p) => p.id)).toEqual(['b', 'c', 'a']);
    expect(state.places.map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });
});