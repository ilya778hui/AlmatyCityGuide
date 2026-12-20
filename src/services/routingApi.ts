import type { Coordinates } from '../types';

export interface DrivingRoute {
  coordinates: Coordinates[];
  distanceKm: number;
  durationMin: number;
}

interface OsrmResponse {
  code: string;
  routes: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
  }[];
}

export async function fetchDrivingRoute(
  from: Coordinates,
  to: Coordinates
): Promise<DrivingRoute> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${from.longitude},${from.latitude};${to.longitude},${to.latitude}` +
    `?overview=full&geometries=geojson`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Сервис маршрутов недоступен: ${response.status}`);
  }

  const data = (await response.json()) as OsrmResponse;
  const route = data.routes[0];
  if (data.code !== 'Ok' || !route) {
    throw new Error('Маршрут не найден');
  }

  return {
    coordinates: route.geometry.coordinates.map(([longitude, latitude]) => ({
      latitude,
      longitude,
    })),
    distanceKm: route.distance / 1000,
    durationMin: Math.round(route.duration / 60),
  };
}