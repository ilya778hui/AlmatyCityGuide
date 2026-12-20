import React, { useCallback } from 'react';
import { Button, FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Place } from '../types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  clearRoute,
  removePlace,
  selectRoutePlaces,
  selectSortByRating,
  toggleSortByRating,
} from '../store/routeSlice';

export default function MyRouteScreen() {
  const dispatch = useAppDispatch();
  const places = useAppSelector(selectRoutePlaces);
  const sortByRating = useAppSelector(selectSortByRating);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Place>) => (
      <View style={styles.row}>
        <Text style={styles.index}>{index + 1}</Text>
        <View style={styles.rowInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>⭐ {item.rating} · {item.address}</Text>
        </View>
        <Pressable onPress={() => dispatch(removePlace(item.id))} hitSlop={10}>
          <Text style={styles.remove}>✕</Text>
        </Pressable>
      </View>
    ),
    [dispatch]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Мой маршрут</Text>

      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Сортировать по рейтингу</Text>
        <Switch
          value={sortByRating}
          onValueChange={() => {
            dispatch(toggleSortByRating());
          }}
        />
      </View>

      <FlatList
        data={places}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Маршрут пуст. Добавьте места из каталога.
          </Text>
        }
      />

      {places.length > 0 && (
        <View style={styles.footer}>
          <Button
            title="Очистить маршрут"
            color="#b91c1c"
            onPress={() => dispatch(clearRoute())}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  title: { fontSize: 24, fontWeight: '800', paddingHorizontal: 16, paddingTop: 8 },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sortLabel: { fontSize: 16 },
  list: { paddingHorizontal: 12, paddingBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  index: { fontSize: 18, fontWeight: '800', color: '#2563eb', width: 24 },
  rowInfo: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 13, color: '#6b7280' },
  remove: { fontSize: 18, color: '#b91c1c', paddingHorizontal: 4 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
  footer: { padding: 12 },
});