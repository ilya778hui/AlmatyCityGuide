import type { NavigatorScreenParams } from '@react-navigation/native';

export type PlaceCategory =
  | 'nature'
  | 'culture'
  | 'food'
  | 'coworking'
  | 'entertainment';

export interface Place {
  id: string;
  name: string;
  description: string;
  category: PlaceCategory;
  rating: number;
  latitude: number;
  longitude: number;
  address: string;
  imageUrl: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

// Параметры навигации: Stack внутри первой вкладки
export type CatalogStackParamList = {
  Catalog: undefined;
  PlaceDetails: { place: Place };
  RouteMap: { place: Place };
};

// Нижние вкладки
export type RootTabParamList = {
  CatalogTab: NavigatorScreenParams<CatalogStackParamList>;
  RouteTab: undefined;
  ProfileTab: undefined;
};