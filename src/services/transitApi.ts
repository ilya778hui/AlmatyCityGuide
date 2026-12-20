import type { Coordinates } from '../types';
import { DGIS_API_KEY } from '../config';

// ---------- Сырые типы ответа 2GIS ----------
interface RawGeometrySegment {
  selection: string;
}

interface RawPlatform {
  geometry: string;
  id: string;
}

interface RawAlternative {
  geometry?: RawGeometrySegment[] | null;
  platforms?: RawPlatform[] | null;
}

interface RawRouteInfo {
  names: string[];
  subtype: string;
  subtype_name: string;
  color?: string;
}

interface RawMovement {
  id: string;
  type: 'walkway' | 'passage' | 'crossing';
  distance: number;
  moving_duration: number;
  waiting_duration: number;
  alternatives?: RawAlternative[] | null;
  platforms?: { names?: string[] | null } | null;
  routes?: RawRouteInfo[] | null;
  waypoint: { name: string; comment: string; subtype: string };
}

interface RawSchedule {
  period?: number;
}

interface RawRoute {
  id: string;
  movements: RawMovement[];
  total_distance: number;
  total_duration: number;
  transfer_count: number;
  total_walkway_distance: string;
  schedules?: RawSchedule[] | null;
}

// ---------- Наши типы ----------
export type LegKind = 'walk' | 'ride';

export interface TransitLeg {
  id: string;
  kind: LegKind;
  distanceM: number;
  durationMin: number;
  waitMin: number;
  transportName: string | null;
  routeName: string | null;
  color: string | null;
  boardStop: string | null;
  alightStop: string | null;
  boardPoint: Coordinates | null;
  alightPoint: Coordinates | null;
  stops: string[];
  points: Coordinates[];
}

export interface TransitRoute {
  id: string;
  totalMin: number;
  totalDistanceM: number;
  transferCount: number;
  walkText: string;
  intervalMin: number | null;
  legs: TransitLeg[];
}

// ---------- Разбор WKT ----------
function parseLineString(wkt: string): Coordinates[] {
  const start = wkt.indexOf('(');
  const end = wkt.lastIndexOf(')');
  if (start === -1 || end === -1) return [];

  return wkt
    .slice(start + 1, end)
    .split(',')
    .map((pair) => pair.trim().split(/\s+/))
    .filter((parts) => parts.length >= 2)
    .map(([lon, lat]) => ({ latitude: Number(lat), longitude: Number(lon) }))
    .filter((c) => Number.isFinite(c.latitude) && Number.isFinite(c.longitude));
}

function parsePoint(wkt: string): Coordinates | null {
  const points = parseLineString(wkt);
  return points.length > 0 ? points[0] : null;
}

function nonEmpty(value: string | undefined): string | null {
  return value !== undefined && value.trim() !== '' ? value : null;
}

// ---------- Преобразование ----------
function toLeg(movement: RawMovement, next: RawMovement | undefined): TransitLeg {
  const alternative = movement.alternatives?.[0];
  const points = (alternative?.geometry ?? []).flatMap((segment) =>
    parseLineString(segment.selection)
  );

  const isRide = movement.type === 'passage';
  const platforms = alternative?.platforms ?? [];
  const firstPlatform = platforms.length > 0 ? platforms[0] : undefined;
  const lastPlatform =
    platforms.length > 0 ? platforms[platforms.length - 1] : undefined;
  const routeInfo = movement.routes?.[0];

  return {
    id: movement.id,
    kind: isRide ? 'ride' : 'walk',
    distanceM: movement.distance,
    durationMin: Math.round(movement.moving_duration / 60),
    waitMin: Math.round(movement.waiting_duration / 60),
    transportName: isRide
      ? routeInfo?.subtype_name ?? (movement.waypoint.subtype === 'metro' ? 'метро' : null)
      : null,
    routeName: isRide ? nonEmpty(routeInfo?.names.join(', ')) : null,
    color: isRide ? routeInfo?.color ?? null : null,
    // Остановка посадки — имя точки начала поездки, выхода — имя начала следующего шага
    boardStop: isRide ? nonEmpty(movement.waypoint.name) : null,
    alightStop: isRide && next ? nonEmpty(next.waypoint.name) : null,
    boardPoint: firstPlatform ? parsePoint(firstPlatform.geometry) : null,
    alightPoint: lastPlatform ? parsePoint(lastPlatform.geometry) : null,
    stops: movement.platforms?.names ?? [],
    points,
  };
}

function toRoute(raw: RawRoute): TransitRoute {
  const legs: TransitLeg[] = [];
  raw.movements.forEach((movement, index) => {
    const isFinish = movement.waypoint.subtype === 'finish';
    const isEmptyWalk = movement.type !== 'passage' && movement.distance === 0;
    if (isFinish || isEmptyWalk) return;
    legs.push(toLeg(movement, raw.movements[index + 1]));
  });

  const period = raw.schedules?.[0]?.period;

  return {
    id: raw.id,
    totalMin: Math.round(raw.total_duration / 60),
    totalDistanceM: raw.total_distance,
    transferCount: raw.transfer_count,
    walkText: raw.total_walkway_distance,
    intervalMin: typeof period === 'number' ? period : null,
    legs,
  };
}

// ---------- Запрос ----------
export async function fetchTransitRoutes(
  from: Coordinates,
  to: Coordinates
): Promise<TransitRoute[]> {
  const response = await fetch(
    `https://routing.api.2gis.com/public_transport/2.0?key=${DGIS_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: { point: { lat: from.latitude, lon: from.longitude } },
        target: { point: { lat: to.latitude, lon: to.longitude } },
        transport: ['pedestrian', 'bus', 'trolleybus', 'metro'],
        locale: 'ru',
        max_result_count: 3,
      }),
    }
  );

  if (response.status === 204) {
    return [];
  }
  if (!response.ok) {
    throw new Error(`Сервис транспорта недоступен: ${response.status}`);
  }

  const raw = (await response.json()) as RawRoute[];
  return raw.map(toRoute);
}