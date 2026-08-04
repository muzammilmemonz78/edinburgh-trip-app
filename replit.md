# Edinburgh & Highlands Trip App

A React Native / Expo (SDK 52) mobile app for a 5-day Edinburgh and Scottish Highlands trip (6–10 August 2026).

## Project Overview

Full itinerary companion app for 4 travellers (Muz, Sej, Adwait, Vaidehi). Features:

- **Today tab** — countdown, weather, "What's Next" card, crew info
- **Plan tab** — colour-coded 5-day timeline with expandable stop cards
- **Explore tab** — place discovery cards with Google Static Maps backgrounds
- **Map tab** — day route launcher cards that open Google Maps
- **Bookings tab** — grouped bookings with map thumbnails

## Stack

- React Native 0.76.9 + Expo SDK 52
- TypeScript
- `expo-linear-gradient` for hero sections and card overlays
- `react-native-maps` installed (not used in main UI — replaced by Google Static Maps API)
- OpenWeatherMap API for weather widget
- Google Static Maps API for card backgrounds and thumbnails
- `@react-navigation/bottom-tabs` + `@react-navigation/native-stack`

## Design System

- Background: `#0f0f1a`
- Cards: `#1a1a2e`
- Accent: `#ff6b35`
- 16px rounded corners on all cards
- Timeline stop type colours: drive=blue, viewpoint=green, food=amber, activity=purple, show=pink, landmark=orange, accommodation=indigo

## Running the App

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone (iOS or Android).

### Building an APK

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

## Data Files (DO NOT MODIFY)

- `src/data/itinerary.ts` — Days 1–2 (Edinburgh)
- `src/data/highlands.ts` — Days 3–5 (Highlands, Skye, Glasgow)
- `src/data/bookings.ts` — All bookings
- `src/data/places.ts` — Curated place recommendations
- `src/data/emergency.ts` — Emergency contacts, accommodation, fuel
- `src/data/types.ts` — Shared TypeScript interfaces

## User Preferences

- Never change `src/data/*` files or `app.json`
- Only redesign `src/screens/` and add to `src/components/`
- Keep dark theme: bg `#0f0f1a`, cards `#1a1a2e`, accent `#ff6b35`

## APIs

- **Google Static Maps**: Key `AIzaSyCdPDZIxHKKNrxsss10BAY-KfHt5rSJ8Lw`
- **OpenWeatherMap**: Key in `src/components/WeatherWidget.tsx`
