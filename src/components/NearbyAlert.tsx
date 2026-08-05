import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList, Linking, Animated,
} from 'react-native';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { PLACES } from '../data/places';
import { loadVisited, saveVisited } from '../utils/storage';

const NEARBY_RADIUS_M = 400; // alert radius in metres
const LIST_RADIUS_M = 1500; // show in list up to 1.5 km

interface NearbyPlace {
  id: string;
  name: string;
  categories: string[];
  distance: number; // metres
  description: string;
  priority?: string;
  lat: number;
  lng: number;
  priceLevel?: string;
}

function haversineM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(m: number): string {
  if (m < 100) return `${Math.round(m)}m away`;
  if (m < 1000) return `${Math.round(m / 10) * 10}m away`;
  return `${(m / 1000).toFixed(1)}km away`;
}

function categoryEmoji(cats: string[]): string {
  if (cats.includes('Coffee')) return '☕';
  if (cats.includes('Bakery')) return '🥐';
  if (cats.includes('Restaurant')) return '🍽️';
  if (cats.includes('Pub') || cats.includes('Nightlife')) return '🍺';
  if (cats.includes('Viewpoint')) return '👀';
  if (cats.includes('Hidden Gem')) return '💎';
  if (cats.includes('Walk')) return '🚶';
  if (cats.includes('Attraction')) return '🏛️';
  if (cats.includes('Shopping')) return '🛍️';
  return '📍';
}

export default function NearbyAlert() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [alertPlace, setAlertPlace] = useState<NearbyPlace | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [permissionDenied, setPermissionDenied] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadVisited().then(ids => setVisited(new Set(ids)));
    startTracking();
  }, []);

  useEffect(() => {
    if (alertPlace) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [alertPlace]);

  const startTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setPermissionDenied(true);
      return;
    }

    // Get initial position
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    updateNearby(pos.coords.latitude, pos.coords.longitude);

    // Watch position
    await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 50, timeInterval: 30000 },
      (loc) => {
        updateNearby(loc.coords.latitude, loc.coords.longitude);
      }
    );
  };

  const updateNearby = (lat: number, lng: number) => {
    setLocation({ lat, lng });

    const withDist: NearbyPlace[] = PLACES
      .filter(p => p.lat && p.lng && p.city === 'Edinburgh') // Only Edinburgh places for proximity
      .map(p => ({
        id: p.id,
        name: p.name,
        categories: p.categories,
        distance: haversineM(lat, lng, p.lat, p.lng),
        description: p.description,
        priority: p.priority,
        lat: p.lat,
        lng: p.lng,
        priceLevel: p.priceLevel,
      }))
      .filter(p => p.distance <= LIST_RADIUS_M)
      .sort((a, b) => a.distance - b.distance);

    setNearbyPlaces(withDist);

    // Find closest non-dismissed, non-visited place within alert radius
    const closest = withDist.find(p => p.distance <= NEARBY_RADIUS_M && !dismissed.has(p.id) && !visited.has(p.id));
    setAlertPlace(closest || null);
  };

  const dismissAlert = () => {
    if (alertPlace) {
      setDismissed(prev => new Set(prev).add(alertPlace.id));
      setAlertPlace(null);
    }
  };

  const toggleVisited = async (placeId: string) => {
    const updated = new Set(visited);
    if (updated.has(placeId)) {
      updated.delete(placeId);
    } else {
      updated.add(placeId);
    }
    setVisited(updated);
    await saveVisited(Array.from(updated));
  };

  const openInMaps = (lat: number, lng: number, name: string) => {
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=&travelmode=walking`);
  };

  if (permissionDenied) {
    return (
      <View style={styles.permDenied}>
        <Text style={styles.permText}>📍 Enable location to see nearby recommendations</Text>
      </View>
    );
  }

  if (!location) return null;

  return (
    <View>
      {/* Alert banner for very close places */}
      {alertPlace && (
        <Animated.View style={[styles.alertBanner, { transform: [{ scale: pulseAnim }] }]}>
          <TouchableOpacity
            style={styles.alertContent}
            onPress={() => openInMaps(alertPlace.lat, alertPlace.lng, alertPlace.name)}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#22c55e', '#16a34a']} style={styles.alertGrad}>
              <View style={styles.alertLeft}>
                <Text style={styles.alertEmoji}>{categoryEmoji(alertPlace.categories)}</Text>
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>
                    {alertPlace.name} is {formatDistance(alertPlace.distance)}!
                  </Text>
                  <Text style={styles.alertSub} numberOfLines={1}>
                    {alertPlace.categories.join(' · ')}{alertPlace.priceLevel ? ` · ${alertPlace.priceLevel}` : ''}
                  </Text>
                </View>
              </View>
              <Text style={styles.alertNav}>→</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.alertDismiss} onPress={dismissAlert}>
            <Text style={styles.alertDismissText}>✕</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Nearby list */}
      {nearbyPlaces.length > 0 && (
        <View style={styles.nearbySection}>
          <View style={styles.nearbyHeader}>
            <View>
              <Text style={styles.nearbyTitle}>NEARBY SPOTS</Text>
              <Text style={styles.nearbySub}>{nearbyPlaces.length} places within 1.5km</Text>
            </View>
            {visited.size > 0 && (
              <View style={styles.visitedCounter}>
                <Text style={styles.visitedCounterText}>✓ {visited.size} visited</Text>
              </View>
            )}
          </View>

          {nearbyPlaces.slice(0, 8).map(place => (
            <View key={place.id} style={[styles.nearbyCard, visited.has(place.id) && styles.nearbyCardVisited]}>
              <TouchableOpacity
                style={styles.nearbyTapArea}
                onPress={() => openInMaps(place.lat, place.lng, place.name)}
                activeOpacity={0.8}
              >
                <View style={styles.nearbyLeft}>
                  <Text style={styles.nearbyEmoji}>{categoryEmoji(place.categories)}</Text>
                </View>
                <View style={styles.nearbyMiddle}>
                  <Text style={[styles.nearbyName, visited.has(place.id) && styles.nearbyNameVisited]}>
                    {visited.has(place.id) ? '✓ ' : ''}{place.name}
                  </Text>
                  <Text style={styles.nearbyMeta} numberOfLines={1}>
                    {place.categories[0]}{place.priceLevel ? ` · ${place.priceLevel}` : ''}
                  </Text>
                </View>
                <View style={styles.nearbyRight}>
                  <Text style={styles.nearbyDist}>{formatDistance(place.distance)}</Text>
                  {place.priority === 'Must Visit' && !visited.has(place.id) && (
                    <View style={styles.mustVisitBadge}>
                      <Text style={styles.mustVisitText}>★</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.visitedBtn, visited.has(place.id) && styles.visitedBtnActive]}
                onPress={() => toggleVisited(place.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.visitedBtnText, visited.has(place.id) && styles.visitedBtnTextActive]}>
                  {visited.has(place.id) ? '✓' : '○'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {nearbyPlaces.length > 8 && (
            <Text style={styles.moreText}>+{nearbyPlaces.length - 8} more nearby</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Permission denied
  permDenied: { margin: 16, padding: 12, backgroundColor: '#1a1a2e', borderRadius: 12 },
  permText: { fontSize: 12, color: '#888', textAlign: 'center' },

  // Alert banner
  alertBanner: { marginHorizontal: 16, marginBottom: 12, borderRadius: 14, overflow: 'visible', position: 'relative' },
  alertContent: { borderRadius: 14, overflow: 'hidden' },
  alertGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  alertLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  alertEmoji: { fontSize: 24, marginRight: 12 },
  alertText: { flex: 1 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  alertSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  alertNav: { fontSize: 22, color: '#fff', fontWeight: '700', marginLeft: 8 },
  alertDismiss: {
    position: 'absolute', top: -6, right: -6, width: 22, height: 22,
    borderRadius: 11, backgroundColor: '#333', alignItems: 'center', justifyContent: 'center',
  },
  alertDismissText: { fontSize: 11, color: '#aaa', fontWeight: '700' },

  // Nearby section
  nearbySection: { marginHorizontal: 16, marginTop: 8, marginBottom: 16 },
  nearbyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  nearbyTitle: { fontSize: 11, fontWeight: '700', color: '#555', letterSpacing: 2, marginBottom: 4 },
  nearbySub: { fontSize: 12, color: '#444' },
  visitedCounter: { backgroundColor: '#22c55e22', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  visitedCounterText: { fontSize: 11, fontWeight: '700', color: '#22c55e' },

  // Nearby card
  nearbyCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e',
    borderRadius: 12, marginBottom: 8, overflow: 'hidden',
  },
  nearbyCardVisited: {
    backgroundColor: '#0d1f0d', borderWidth: 1, borderColor: '#22c55e33',
  },
  nearbyTapArea: {
    flexDirection: 'row', alignItems: 'center', flex: 1, padding: 12,
  },
  nearbyLeft: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#2d2d44', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  nearbyEmoji: { fontSize: 18 },
  nearbyMiddle: { flex: 1 },
  nearbyName: { fontSize: 14, fontWeight: '600', color: '#fff' },
  nearbyNameVisited: { color: '#22c55e' },
  nearbyMeta: { fontSize: 11, color: '#888', marginTop: 2 },
  nearbyRight: { alignItems: 'flex-end', marginLeft: 8 },
  nearbyDist: { fontSize: 12, fontWeight: '700', color: '#22c55e' },
  mustVisitBadge: { marginTop: 4, backgroundColor: '#ff6b3533', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  mustVisitText: { fontSize: 10, color: '#ff6b35', fontWeight: '700' },

  // Visited button
  visitedBtn: {
    width: 40, alignItems: 'center', justifyContent: 'center',
    borderLeftWidth: 1, borderLeftColor: '#2d2d44',
  },
  visitedBtnActive: {
    backgroundColor: '#22c55e22', borderLeftColor: '#22c55e44',
  },
  visitedBtnText: { fontSize: 18, color: '#555' },
  visitedBtnTextActive: { color: '#22c55e' },

  moreText: { fontSize: 11, color: '#555', textAlign: 'center', marginTop: 4 },
});
