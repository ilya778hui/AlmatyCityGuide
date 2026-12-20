import { store } from './index';
import { hydrateRoute } from './routeSlice';
import { hydrateProfile } from './profileSlice';
import { loadProfile, loadRoute, saveProfile, saveRoute } from '../services/storage';

export async function initPersistence(): Promise<void> {
  // 1) Загружаем сохранённые данные
  const [storedRoute, storedProfile] = await Promise.all([loadRoute(), loadProfile()]);
  if (storedRoute !== null) {
    store.dispatch(hydrateRoute(storedRoute));
  }
  if (storedProfile !== null) {
    store.dispatch(hydrateProfile(storedProfile));
  }

  // 2) При каждом изменении сохраняем нужную часть состояния
  let previousRoute = store.getState().route;
  let previousProfile = store.getState().profile;

  store.subscribe(() => {
    const state = store.getState();

    if (state.route !== previousRoute) {
      previousRoute = state.route;
      void saveRoute({
        places: state.route.places,
        sortByRating: state.route.sortByRating,
      });
    }

    if (state.profile !== previousProfile) {
      previousProfile = state.profile;
      void saveProfile({ name: state.profile.name });
    }
  });
}