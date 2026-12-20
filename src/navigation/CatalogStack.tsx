import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { CatalogStackParamList } from '../types';
import CatalogScreen from '../screens/CatalogScreen';
import PlaceDetailsScreen from '../screens/PlaceDetailsScreen';
import RouteMapScreen from '../screens/RouteMapScreen';

const Stack = createNativeStackNavigator<CatalogStackParamList>();

export default function CatalogStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Catalog"
        component={CatalogScreen}
        options={{ title: 'Almaty City Guide' }}
      />
      <Stack.Screen
        name="PlaceDetails"
        component={PlaceDetailsScreen}
        options={({ route }) => ({ title: route.params.place.name })}
      />
      <Stack.Screen
        name="RouteMap"
        component={RouteMapScreen}
        options={{ title: 'Как добраться' }}
      />
    </Stack.Navigator>
  );
}