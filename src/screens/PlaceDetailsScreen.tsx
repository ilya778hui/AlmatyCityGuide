import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CatalogStackParamList } from '../types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addPlace, removePlace, selectIsInRoute } from '../store/routeSlice';
import { formatDistance, haversineKm } from '../services/geo';
import { useUserLocation } from '../services/useUserLocation';
import { getPlaceImage } from '../services/placeImages';

type Props = NativeStackScreenProps<CatalogStackParamList, 'PlaceDetails'>;

export default function PlaceDetailsScreen({ route, navigation }: Props) {
  const { place } = route.params;
  const dispatch = useAppDispatch();
  const inRoute = useAppSelector(selectIsInRoute(place.id));
  const { coords } = useUserLocation();

  const distanceText = coords
    ? formatDistance(haversineKm(coords, place))
    : 'определяем...';

  const onToggle = () => {
    if (inRoute) {
      dispatch(removePlace(place.id));
    } else {
      dispatch(addPlace(place));
    }
  };

  return (
    <ScrollView style={styles.container}>
                  <Image source={getPlaceImage(place)} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.title}>{place.name}</Text>
        <Text style={styles.meta}>
          {place.category} · ⭐ {place.rating}
        </Text>
        <Text style={styles.address}>📍 {place.address}</Text>
        <Text style={styles.address}>🧭 От вас: {distanceText}</Text>
        <Text style={styles.description}>{place.description}</Text>

        <Pressable
          onPress={() => navigation.navigate('RouteMap', { place })}
          style={styles.linkButton}
        >
          <Text style={styles.linkText}>🗺️ Показать на карте и как добраться</Text>
        </Pressable>

        <Pressable
          onPress={onToggle}
          style={[styles.button, inRoute && styles.buttonSecondary]}
        >
          <Text style={[styles.buttonText, inRoute && styles.buttonTextSecondary]}>
            {inRoute ? 'Убрать из маршрута' : 'Добавить в маршрут'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 240, backgroundColor: '#e5e7eb' },
  body: { padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  meta: { fontSize: 15, color: '#4b5563' },
  address: { fontSize: 14, color: '#6b7280' },
  description: { fontSize: 16, lineHeight: 22, marginTop: 4 },
  linkButton: {
    marginTop: 12,
    backgroundColor: '#e0e7ff',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  linkText: { color: '#1e3a8a', fontSize: 15, fontWeight: '600' },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: '#fee2e2' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  buttonTextSecondary: { color: '#b91c1c' },
});