import { formatDistance, haversineKm } from '../services/geo';

describe('haversineKm', () => {
  it('возвращает 0 для одной и той же точки', () => {
    const point = { latitude: 43.2389, longitude: 76.9455 };
    expect(haversineKm(point, point)).toBe(0);
  });

  it('один градус широты примерно равен 111.19 км', () => {
    const a = { latitude: 0, longitude: 0 };
    const b = { latitude: 1, longitude: 0 };
    expect(haversineKm(a, b)).toBeCloseTo(111.19, 1);
  });

  it('считает расстояние от Арбата до Медеу около 14-15 км', () => {
    const arbat = { latitude: 43.2589, longitude: 76.9444 };
    const medeu = { latitude: 43.1572, longitude: 77.0586 };
    const distance = haversineKm(arbat, medeu);
    expect(distance).toBeGreaterThan(14);
    expect(distance).toBeLessThan(15.2);
  });

  it('расстояние симметрично: A-B равно B-A', () => {
    const a = { latitude: 43.2634, longitude: 76.957 };
    const b = { latitude: 43.0505, longitude: 76.9843 };
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 10);
  });
});

describe('formatDistance', () => {
  it('показывает метры, если меньше километра', () => {
    expect(formatDistance(0.45)).toBe('450 м');
  });

  it('показывает километры с одним знаком после запятой', () => {
    expect(formatDistance(12.34)).toBe('12.3 км');
  });
});