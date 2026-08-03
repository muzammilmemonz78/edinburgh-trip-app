# Edinburgh Trip App 🏴󠁧󠁢󠁳󠁣󠁴󠁿

A React Native/Expo app for the 4-day Edinburgh trip (6-9 August 2026).

## Features
- Day-by-day itinerary with expandable activity cards
- Google Maps integration (tap to navigate to any location)
- Walking directions from the Airbnb
- Restaurant & pub guide with ratings and price ranges
- Quick-access map links (supermarket, pharmacy, ATM nearby)
- Trip info: weather, transport, emergency numbers, Fringe info
- Dark theme, works offline once loaded

## How to Build the APK

### Prerequisites
1. Install Node.js (already done)
2. Install Expo CLI: `npm install -g expo-cli`
3. Install EAS CLI: `npm install -g eas-cli`
4. Create free Expo account: https://expo.dev/

### Steps

```bash
# 1. Install dependencies
cd edinburgh-trip
npm install

# 2. Login to Expo
eas login

# 3. Build the APK (builds in the cloud, no Android Studio needed!)
eas build -p android --profile preview

# This takes ~10-15 min. Downloads an APK file you can share via WhatsApp/email.
```

### Alternative: Run in Expo Go (no build needed, instant preview)
```bash
npx expo start
```
Then scan the QR code with Expo Go app on your phone.

## To Add Day 3 & 4
Edit `src/data/itinerary.ts` and fill in the Day 3 and Day 4 activities.

## Sharing the APK
Once built, EAS gives you a download link. Share with Adwait, Vaidehi, Sej:
- WhatsApp the APK directly
- Or share the Expo Go QR code for instant access without installing
