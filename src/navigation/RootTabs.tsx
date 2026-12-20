import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { RootTabParamList } from '../types';
import CatalogStack from './CatalogStack';
import MyRouteScreen from '../screens/MyRouteScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function RootTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="CatalogTab"
        component={CatalogStack}
        options={{ title: 'Каталог', tabBarIcon: () => <Text>🏙️</Text> }}
      />
      <Tab.Screen
        name="RouteTab"
        component={MyRouteScreen}
        options={{ title: 'Мой маршрут', tabBarIcon: () => <Text>🗺️</Text> }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Профиль', tabBarIcon: () => <Text>👤</Text> }}
      />
    </Tab.Navigator>
  );
}