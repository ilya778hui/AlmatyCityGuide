import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CatalogStackParamList, Coordinates } from '../types';
import { useUserLocation } from '../services/useUserLocation';
import { fetchDrivingRoute } from '../services/routingApi';
import type { DrivingRoute } from '../services/routingApi';
import { fetchTransitRoutes } from '../services/transitApi';
import type { TransitRoute } from '../services/transitApi';
import { formatDistance } from '../services/geo';

type Props = NativeStackScreenProps<CatalogStackParamList, 'RouteMap'>;
type Mode = 'bus' | 'car';

const EDGE_PADDING = { top: 80, right: 50, bottom: 340, left: 50 };

export default function RouteMapScreen({ route }: Props) {
  const { place } = route.params;
  const { coords, status: locationStatus, refresh } = useUserLocation();
  const mapRef = useRef<MapView>(null);

  const [mode, setMode] = useState<Mode>('bus');

  // Машина
  const [drivingRoute, setDrivingRoute] = useState<DrivingRoute | null>(null);
  const [carLoading, setCarLoading] = useState(false);
  const [carError, setCarError] = useState<string | null>(null);

  // Автобус
  const [transitRoutes, setTransitRoutes] = useState<TransitRoute[] | null>(null);
  const [transitLoading, setTransitLoading] = useState(false);
  const [transitError, setTransitError] = useState<string | null>(null);
  const [selected, setSelected] = useState(0);

  const destination = useMemo<Coordinates>(
    () => ({ latitude: place.latitude, longitude: place.longitude }),
    [place.latitude, place.longitude]
  );

  const loadCar = useCallback(async () => {
    if (!coords) return;
    setCarLoading(true);
    setCarError(null);
    try {
      const result = await fetchDrivingRoute(coords, destination);
      setDrivingRoute(result);
    } catch (e) {
      setCarError(e instanceof Error ? e.message : 'Не удалось построить маршрут');
    } finally {
      setCarLoading(false);
    }
  }, [coords, destination]);

  const loadTransit = useCallback(async () => {
    if (!coords) return;
    setTransitLoading(true);
    setTransitError(null);
    try {
      const result = await fetchTransitRoutes(coords, destination);
      setTransitRoutes(result);
      setSelected(0);
    } catch (e) {
      setTransitError(
        e instanceof Error ? e.message : 'Не удалось получить маршруты транспорта'
      );
    } finally {
      setTransitLoading(false);
    }
  }, [coords, destination]);

  // Загружаем данные для выбранного режима, когда известны координаты
  useEffect(() => {
    if (mode === 'car' && coords && drivingRoute === null) {
      void loadCar();
    }
    if (mode === 'bus' && coords && transitRoutes === null) {
      void loadTransit();
    }
  }, [mode, coords, drivingRoute, transitRoutes, loadCar, loadTransit]);

  const selectedRoute: TransitRoute | null = transitRoutes?.[selected] ?? null;

  // Подгоняем камеру под маршрут
  useEffect(() => {
    let points: Coordinates[] = [];
    if (mode === 'bus' && selectedRoute) {
      points = selectedRoute.legs.flatMap((leg) => leg.points);
    } else if (mode === 'car' && drivingRoute) {
      points = drivingRoute.coordinates;
    }
    if (points.length > 1) {
      mapRef.current?.fitToCoordinates(points, {
        edgePadding: EDGE_PADDING,
        animated: true,
      });
    }
  }, [mode, selectedRoute, drivingRoute]);

  const open2Gis = () => {
    void Linking.openURL(
      `https://2gis.kz/almaty?m=${place.longitude},${place.latitude}/16`
    );
  };

  const renderCar = () => {
    if (carError !== null) {
      return (
        <>
          <Text style={styles.error}>{carError}</Text>
          <Button title="Повторить" onPress={() => void loadCar()} />
        </>
      );
    }
    if (carLoading || drivingRoute === null) {
      return (
        <View style={styles.row}>
          <ActivityIndicator />
          <Text style={styles.hint}>Строим маршрут...</Text>
        </View>
      );
    }
    return (
      <Text style={styles.info}>
        🚗 {formatDistance(drivingRoute.distanceKm)} · {drivingRoute.durationMin} мин
      </Text>
    );
  };

  const renderBus = () => {
    if (transitError !== null) {
      return (
        <>
          <Text style={styles.error}>{transitError}</Text>
          <Button title="Повторить" onPress={() => void loadTransit()} />
        </>
      );
    }
    if (transitLoading || transitRoutes === null) {
      return (
        <View style={styles.row}>
          <ActivityIndicator />
          <Text style={styles.hint}>Ищем автобусы...</Text>
        </View>
      );
    }
    if (selectedRoute === null) {
      return (
        <Text style={styles.hint}>
          Маршрутов на общественном транспорте не найдено. Попробуйте режим «Машина».
        </Text>
      );
    }

    return (
      <>
        <View style={styles.chips}>
          {transitRoutes.map((r, index) => (
            <Pressable
              key={r.id}
              onPress={() => setSelected(index)}
              style={[styles.chip, index === selected && styles.chipActive]}
            >
              <Text style={[styles.chipText, index === selected && styles.chipTextActive]}>
                Вариант {index + 1} · {r.totalMin} мин
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.info}>
          ⏱ {selectedRoute.totalMin} мин · пересадок: {selectedRoute.transferCount} ·{' '}
          {selectedRoute.walkText}
        </Text>

        {selectedRoute.legs.map((leg) =>
          leg.kind === 'ride' ? (
            <View key={leg.id} style={styles.leg}>
              <Text
                style={[styles.legTitle, leg.color !== null ? { color: leg.color } : null]}
              >
                🚌 {leg.transportName ?? 'Транспорт'} {leg.routeName ?? ''}
              </Text>
              {leg.boardStop !== null ? (
                <Text style={styles.legText}>Сесть: «{leg.boardStop}»</Text>
              ) : null}
              <Text style={styles.legText}>
                Проехать ≈ {leg.stops.length + 1} ост. · {leg.durationMin} мин
              </Text>
              {leg.alightStop !== null ? (
                <Text style={styles.legText}>Выйти: «{leg.alightStop}»</Text>
              ) : null}
              {leg.waitMin > 0 ? (
                <Text style={styles.legMuted}>
                  Ожидание ≈ {leg.waitMin} мин
                  {selectedRoute.intervalMin !== null
                    ? ` (интервал ${selectedRoute.intervalMin} мин)`
                    : ''}
                </Text>
              ) : null}
            </View>
          ) : (
            <View key={leg.id} style={styles.leg}>
              <Text style={styles.legText}>
                🚶 Пешком {leg.distanceM} м (≈ {leg.durationMin} мин)
              </Text>
            </View>
          )
        )}
      </>
    );
  };

  const locationProblem = locationStatus === 'denied' || locationStatus === 'error';

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: place.latitude,
          longitude: place.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
        showsUserLocation
      >
        <Marker
          coordinate={destination}
          title={place.name}
          description={place.address}
        />

        {mode === 'car' && drivingRoute && (
          <Polyline
            coordinates={drivingRoute.coordinates}
            strokeWidth={5}
            strokeColor="#2563eb"
          />
        )}

        {mode === 'bus' &&
          selectedRoute?.legs.map((leg) => (
            <Polyline
              key={`line-${leg.id}`}
              coordinates={leg.points}
              strokeWidth={leg.kind === 'ride' ? 6 : 4}
              strokeColor={leg.kind === 'ride' ? leg.color ?? '#2563eb' : '#6b7280'}
              lineDashPattern={leg.kind === 'walk' ? [6, 6] : undefined}
            />
          ))}

        {mode === 'bus' &&
          selectedRoute?.legs.map((leg) =>
            leg.kind === 'ride' ? (
              <React.Fragment key={`stops-${leg.id}`}>
                {leg.boardPoint !== null && (
                  <Marker
                    coordinate={leg.boardPoint}
                    title={`Посадка: ${leg.boardStop ?? ''}`}
                    description={`${leg.transportName ?? ''} ${leg.routeName ?? ''}`}
                    pinColor="green"
                  />
                )}
                {leg.alightPoint !== null && (
                  <Marker
                    coordinate={leg.alightPoint}
                    title={`Выход: ${leg.alightStop ?? ''}`}
                    pinColor="orange"
                  />
                )}
              </React.Fragment>
            ) : null
          )}
      </MapView>

      <View style={styles.panel}>
        <Text style={styles.title}>{place.name}</Text>

        <View style={styles.tabs}>
          <Pressable
            onPress={() => setMode('bus')}
            style={[styles.tab, mode === 'bus' && styles.tabActive]}
          >
            <Text style={[styles.tabText, mode === 'bus' && styles.tabTextActive]}>
              🚌 Автобус
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('car')}
            style={[styles.tab, mode === 'car' && styles.tabActive]}
          >
            <Text style={[styles.tabText, mode === 'car' && styles.tabTextActive]}>
              🚗 Машина
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          {locationProblem ? (
            <>
              <Text style={styles.hint}>
                Нет доступа к геолокации, маршрут от вас построить нельзя.
              </Text>
              <Button title="Попробовать снова" onPress={() => void refresh()} />
            </>
          ) : !coords ? (
            <View style={styles.row}>
              <ActivityIndicator />
              <Text style={styles.hint}>Определяем ваше местоположение...</Text>
            </View>
          ) : mode === 'bus' ? (
            renderBus()
          ) : (
            renderCar()
          )}

          <Pressable onPress={open2Gis} style={styles.linkButton}>
            <Text style={styles.linkText}>🗺️ Открыть в 2ГИС</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 16,
    maxHeight: 330,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  title: { fontSize: 18, fontWeight: '800' },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
  },
  tabActive: { backgroundColor: '#2563eb' },
  tabText: { fontWeight: '600', color: '#374151' },
  tabTextActive: { color: '#fff' },
  scroll: { flexGrow: 0 },
  scrollContent: { gap: 8, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hint: { color: '#6b7280' },
  error: { color: '#b91c1c' },
  info: { fontSize: 15, fontWeight: '700', color: '#2563eb' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
  },
  chipActive: { backgroundColor: '#1e3a8a' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  leg: {
    borderLeftWidth: 3,
    borderLeftColor: '#d1d5db',
    paddingLeft: 10,
    gap: 2,
  },
  legTitle: { fontSize: 16, fontWeight: '800' },
  legText: { fontSize: 14, color: '#111827' },
  legMuted: { fontSize: 13, color: '#6b7280' },
  linkButton: {
    backgroundColor: '#e0e7ff',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  linkText: { color: '#1e3a8a', fontWeight: '600' },
});