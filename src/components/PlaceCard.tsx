import React, { useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Place } from '../types';
import { formatDistance } from '../services/geo';
import { getPlaceImage } from '../services/placeImages';

interface Props {
  place: Place;
  distanceKm: number | null;
  index: number;
  onPress: () => void;
}

function PlaceCard({ place, distanceKm, index, onPress }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;
  const scale = useRef(new Animated.Value(1)).current;

  // Плавное появление карточки с небольшой задержкой по номеру
  useEffect(() => {
    const delay = Math.min(index, 6) * 80;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  // Лёгкое «вдавливание» карточки при нажатии
  const animateScale = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      speed: 30,
      bounciness: 0,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[styles.wrapper, { opacity, transform: [{ translateY }, { scale }] }]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animateScale(0.97)}
        onPressOut={() => animateScale(1)}
        style={styles.card}
      >
        <Image source={getPlaceImage(place)} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name}>{place.name}</Text>
          <Text style={styles.meta}>
            {place.category} · ⭐ {place.rating}
          </Text>
          <Text style={styles.address} numberOfLines={1}>
            {place.address}
          </Text>
          {distanceKm !== null && (
            <Text style={styles.distance}>🧭 {formatDistance(distanceKm)} от вас</Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default React.memo(PlaceCard);

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: '100%', height: 150, backgroundColor: '#e5e7eb' },
  info: { padding: 12, gap: 4 },
  name: { fontSize: 17, fontWeight: '700' },
  meta: { fontSize: 14, color: '#4b5563' },
  address: { fontSize: 13, color: '#6b7280' },
  distance: { fontSize: 13, color: '#2563eb', fontWeight: '600' },
});