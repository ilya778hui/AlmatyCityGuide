# Almaty City Guide

Мобильное приложение-путеводитель по Алматы на React Native (Expo SDK) и TypeScript.
Экзаменационный проект по дисциплине «React Native», AlmaU, вариант №2.

Возможности
- Каталог мест с поиском, сортировкой сначала ближайшие и анимацией карточек
- Экран места: галерея, описание, режим работы, советы
- «Мой маршрут»: добавление и удаление мест, сортировка по рейтингу, сохранение в AsyncStorage
- Карта: маршрут на машине (OSRM) и на общественном транспорте с номерами автобусов и остановками (2ГИС)
- Геолокация (expo-location) с запросом разрешения и расчётом расстояния
- Профиль: имя, статистика маршрута

Стек
Expo, React Native, TypeScript (без `any`), Redux Toolkit, React Navigation (Bottom Tabs + Native Stack),
AsyncStorage, expo-location, react-native-maps, Jest.

Архитектура
//`src/components`, `src/screens`, `src/navigation`, `src/store`, `src/services`, `src/types`, `src/tests`

REST API
Данные мест: MockAPI (`/places`). Маршруты: OSRM и 2GIS Public Transport API.

Запуск
```bash
npm install
npx expo start
```
Откройте приложение в Expo Go, отсканировав QR-код.

Тесты
```bash
npm test
```

Фото: Wikimedia Commons.