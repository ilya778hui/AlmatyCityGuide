import React from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectPlaces } from '../store/placesSlice';
import { selectProfileName, setName } from '../store/profileSlice';
import { clearRoute, selectRoutePlaces } from '../store/routeSlice';
import { useUserLocation } from '../services/useUserLocation';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const name = useAppSelector(selectProfileName);
  const routePlaces = useAppSelector(selectRoutePlaces);
  const allPlaces = useAppSelector(selectPlaces);
  const { coords, status, refresh } = useUserLocation();

  const averageRating =
    routePlaces.length > 0
      ? (routePlaces.reduce((sum, p) => sum + p.rating, 0) / routePlaces.length).toFixed(1)
      : '—';

  const initial = name.trim() !== '' ? name.trim().charAt(0).toUpperCase() : '?';

  const locationText =
    status === 'granted' && coords
      ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
      : status === 'loading' || status === 'idle'
        ? 'Определяем...'
        : status === 'denied'
          ? 'Нет разрешения на геолокацию'
          : 'Не удалось определить';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <Text style={styles.label}>Ваше имя</Text>
        <TextInput
          style={styles.input}
          placeholder="Введите имя"
          value={name}
          onChangeText={(text) => dispatch(setName(text))}
          maxLength={30}
        />

        <Text style={styles.sectionTitle}>Статистика</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{routePlaces.length}</Text>
            <Text style={styles.statLabel}>мест в маршруте</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{averageRating}</Text>
            <Text style={styles.statLabel}>средний рейтинг</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{allPlaces.length}</Text>
            <Text style={styles.statLabel}>мест в каталоге</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Моё местоположение</Text>
        <View style={styles.box}>
          <Text style={styles.boxText}>📍 {locationText}</Text>
          <Button title="Обновить" onPress={() => void refresh()} />
        </View>

        <Text style={styles.sectionTitle}>Маршрут</Text>
        <View style={styles.box}>
          <Button
            title="Очистить маршрут"
            color="#b91c1c"
            disabled={routePlaces.length === 0}
            onPress={() => dispatch(clearRoute())}
          />
        </View>

        <Text style={styles.footer}>
          Almaty City Guide · данные: MockAPI, маршруты: 2ГИС и OSRM
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  content: { padding: 16, gap: 10 },
  avatar: {
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '800' },
  label: { fontSize: 14, color: '#6b7280' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontSize: 24, fontWeight: '800', color: '#2563eb' },
  statLabel: { fontSize: 12, color: '#6b7280', textAlign: 'center' },
  box: { backgroundColor: '#fff', borderRadius: 12, padding: 12, gap: 8 },
  boxText: { fontSize: 15 },
  footer: { textAlign: 'center', color: '#9ca3af', fontSize: 12, marginTop: 16 },
});