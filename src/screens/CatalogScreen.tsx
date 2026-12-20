import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { ListRenderItemInfo } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CatalogStackParamList, Place } from '../types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchPlaces,
  selectPlaces,
  selectPlacesError,
  selectPlacesStatus,
} from '../store/placesSlice';
import PlaceCard from '../components/PlaceCard';
import { haversineKm } from '../services/geo';
import { useUserLocation } from '../services/useUserLocation';

type Props = NativeStackScreenProps<CatalogStackParamList, 'Catalog'>;

interface PlaceWithDistance {
  place: Place;
  distanceKm: number | null;
}

export default function CatalogScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const places = useAppSelector(selectPlaces);
  const status = useAppSelector(selectPlacesStatus);
  const error = useAppSelector(selectPlacesError);
  const { coords, status: locationStatus, refresh: refreshLocation } = useUserLocation();

  const [query, setQuery] = useState('');
  const [nearestFirst, setNearestFirst] = useState(false);

  const loadPlaces = useCallback(() => {
    void dispatch(fetchPlaces());
  }, [dispatch]);

  useEffect(() => {
    loadPlaces();
  }, [loadPlaces]);

  const items = useMemo<PlaceWithDistance[]>(() => {
    const q = query.trim().toLowerCase();
    const filtered =
      q === ''
        ? places
        : places.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.address.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q)
          );

    const withDistance = filtered.map((p) => ({
      place: p,
      distanceKm: coords ? haversineKm(coords, p) : null,
    }));

    if (nearestFirst && coords) {
      withDistance.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    }
    return withDistance;
  }, [places, query, coords, nearestFirst]);

    const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<PlaceWithDistance>) => (
      <PlaceCard
        place={item.place}
        distanceKm={item.distanceKm}
        index={index}
        onPress={() => navigation.navigate('PlaceDetails', { place: item.place })}
      />
    ),
    [navigation]
  );

  // 1) Загрузка
  if (status === 'loading' && places.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.hint}>Загружаем места...</Text>
      </View>
    );
  }

  // 2) Ошибка сети
  if (status === 'failed' && places.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Не удалось загрузить данные</Text>
        <Text style={styles.hint}>{error}</Text>
        <Button title="Повторить" onPress={loadPlaces} />
      </View>
    );
  }

  // 3) Данные
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Поиск по названию, адресу, категории"
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />

      {locationStatus === 'denied' || locationStatus === 'error' ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {locationStatus === 'denied'
              ? 'Нет доступа к геолокации. Расстояние недоступно.'
              : 'Не удалось определить местоположение.'}
          </Text>
          <Button title="Попробовать снова" onPress={() => void refreshLocation()} />
        </View>
      ) : (
        <Pressable
          onPress={() => setNearestFirst((v) => !v)}
          style={[styles.chip, nearestFirst && styles.chipActive]}
        >
          <Text style={[styles.chipText, nearestFirst && styles.chipTextActive]}>
            📍 Сначала ближайшие
          </Text>
        </Pressable>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.place.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Ничего не найдено</Text>}
        refreshControl={
          <RefreshControl refreshing={status === 'loading'} onRefresh={loadPlaces} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  search: {
    backgroundColor: '#fff',
    margin: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    fontSize: 16,
  },
  chip: {
    alignSelf: 'flex-start',
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
  },
  chipActive: { backgroundColor: '#2563eb' },
  chipText: { fontSize: 14, color: '#374151' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  banner: {
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#fef3c7',
    gap: 4,
  },
  bannerText: { color: '#92400e' },
  list: { paddingHorizontal: 12, paddingBottom: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
  hint: { color: '#6b7280', textAlign: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '700' },
});