import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Place } from '../types';

const ROUTE_KEY = 'almaty_guide_route_v1';
const PROFILE_KEY = 'almaty_guide_profile_v1';

export interface StoredRoute {
  places: Place[];
  sortByRating: boolean;
}

export interface StoredProfile {
  name: string;
}

export async function saveRoute(data: StoredRoute): Promise<void> {
  try {
    await AsyncStorage.setItem(ROUTE_KEY, JSON.stringify(data));
  } catch {
    // Ошибка записи не должна ронять приложение
  }
}

export async function loadRoute(): Promise<StoredRoute | null> {
  try {
    const raw = await AsyncStorage.getItem(ROUTE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as StoredRoute;
    if (!Array.isArray(parsed.places)) return null;
    return { places: parsed.places, sortByRating: Boolean(parsed.sortByRating) };
  } catch {
    return null;
  }
}

export async function saveProfile(data: StoredProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(data));
  } catch {
    // Ошибка записи не должна ронять приложение
  }
}

export async function loadProfile(): Promise<StoredProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as StoredProfile;
    return { name: typeof parsed.name === 'string' ? parsed.name : '' };
  } catch {
    return null;
  }
}