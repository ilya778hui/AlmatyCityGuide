import type { Place } from '../types';

export const BASE_URL = 'https://6b27dc8415c95b15f6106c15.mockapi.io';

export async function fetchPlacesFromApi(): Promise<Place[]> {
  const response = await fetch(`${BASE_URL}/places`);

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }

  const data = (await response.json()) as Place[];
  return data;
}