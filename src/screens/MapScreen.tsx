import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ACCOMMODATIONS } from '../data/emergency';
import NearbyAlert from '../components/NearbyAlert';

const MAPS_KEY = 'AIzaSyCdPDZIxHKKNrxsss10BAY-KfHt5rSJ8Lw';

function staticMap(lat: number, lng: number, zoom = 10) {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=800x300&scale=2&maptype=roadmap&style=element:geometry%7Ccolor:0x1a1a2e&style=feature:road%7Celement:geometry%7Ccolor:0x2d2d44&style=feature:water%7Celement:geometry%7Ccolor:0x0a0a18&style=element:labels.text.fill%7Ccolor:0xff6b35&key=${MAPS_KEY}`;
}

const DAY_ROUTES = [
  {
    id: 1,
    emoji: '✈️',
    label: 'Day 1 — Arrival Day',
    subtitle: 'Airport/Station → Old Town → Arthur\'s Seat',
    distance: 'Edinburgh',
    drive: '~1 hr total',
    url: 'https://www.google.com/maps/dir/Edinburgh+Airport/Edinburgh+Waverley+Station/6+Drummond+Street+Edinburgh/The+Real+Mary+Kings+Close/Arthurs+Seat',
    gradient: ['#1f1040', '#6366f1'] as [string, string],
    center: { lat: 55.9533, lng: -3.1883 },
    zoom: 13,
  },
  {
    id: 2,
    emoji: '🏰',
    label: 'Day 2 — Castle to Palace',
    subtitle: 'Edinburgh Castle · Royal Mile · Ghost Tour',
    distance: 'Edinburgh',
    drive: '~30 min walking',
    url: 'https://www.google.com/maps/dir/Edinburgh+Castle/St+Giles+Cathedral/Palace+of+Holyroodhouse/Grassmarket+Edinburgh',
    gradient: ['#1a0030', '#a855f7'] as [string, string],
    center: { lat: 55.9495, lng: -3.1930 },
    zoom: 14,
  },
  {
    id: 3,
    emoji: '🏔️',
    label: 'Day 3 — Edinburgh → Inverness',
    subtitle: 'Glencoe · Ben Nevis · Loch Ness · Urquhart',
    distance: '~280 miles',
    drive: '~7 hrs driving',
    url: 'https://www.google.com/maps/dir/Edinburgh/Tyndrum/Three+Sisters+Glencoe/Fort+William/Glen+Nevis/Fort+Augustus/Urquhart+Castle/Inverness',
    gradient: ['#001a10', '#22c55e'] as [string, string],
    center: { lat: 56.8198, lng: -4.8 },
    zoom: 7,
  },
  {
    id: 4,
    emoji: '🌊',
    label: 'Day 4 — Isle of Skye',
    subtitle: 'Eilean Donan · Portree · Old Man of Storr · Quiraing',
    distance: '~220 miles',
    drive: '~9 hrs total',
    url: 'https://www.google.com/maps/dir/Inverness/Eilean+Donan+Castle/Portree+Isle+of+Skye/Old+Man+of+Storr/Kilt+Rock+Skye/Quiraing+Skye/Sligachan+Old+Bridge/Inverness',
    gradient: ['#001828', '#3b82f6'] as [string, string],
    center: { lat: 57.4069, lng: -6.1953 },
    zoom: 9,
  },
  {
    id: 5,
    emoji: '🛫',
    label: 'Day 5 — Inverness → Glasgow',
    subtitle: 'House of Bruar · Pitlochry · Glasgow Airport',
    distance: '~180 miles',
    drive: '~4 hrs driving',
    url: 'https://www.google.com/maps/dir/Inverness/House+of+Bruar/Pitlochry/Glasgow+Airport',
    gradient: ['#200a00', '#ff6b35'] as [string, string],
    center: { lat: 56.8, lng: -4.0 },
    zoom: 7,
  },
];

function RouteCard({ route }: { route: typeof DAY_ROUTES[0] }) {
  const [imgError, setImgError] = useState(false);
  const mapUrl = staticMap(route.center.lat, route.center.lng, route.zoom);

  return (
    <TouchableOpacity
      style={styles.routeCard}
      onPress={() => Linking.openURL(route.url)}
      activeOpacity={0.8}
    >
      {/* Map background */}
      {!imgError ? (
        <Image
          source={{ uri: mapUrl }}
          style={styles.routeMapBg}
          onError={() => setImgError(true)}
        />
      ) : (
        <LinearGradient colors={route.gradient} style={styles.routeMapBg} />
      )}

      {/* Dark overlay */}
      <LinearGradient
        colors={['rgba(10,10,20,0.3)', 'rgba(10,10,20,0.85)', 'rgba(10,10,20,0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.routeOverlay}
      />

      {/* Accent bar */}
      <LinearGradient
        colors={route.gradient}
        style={styles.routeAccentBar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      {/* Content */}
      <View style={styles.routeContent}>
        <View style={styles.routeDayCircle}>
          <Text style={styles.routeDayNum}>{route.id}</Text>
        </View>
        <View style={styles.routeInfo}>
          <Text style={styles.routeLabel}>{route.emoji}  {route.label}</Text>
          <Text style={styles.routeSub}>{route.subtitle}</Text>
          <View style={styles.routeMeta}>
            <View style={styles.routeMetaPill}>
              <Text style={styles.routeMetaText}>📍 {route.distance}</Text>
            </View>
            <View style={styles.routeMetaPill}>
              <Text style={styles.routeMetaText}>🚗 {route.drive}</Text>
            </View>
          </View>
        </View>
        <Text style={styles.routeArrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MapScreen() {
  const openCurrentLocation = () => Linking.openURL('https://www.google.com/maps/@0,0,15z');

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── Locate Me ── */}
      <TouchableOpacity onPress={openCurrentLocation} activeOpacity={0.8}>
        <LinearGradient
          colors={['#ff6b35', '#ff4500']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.locateBtn}
        >
          <Text style={styles.locateText}>📍  Open Google Maps</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Nearby Recommendations ── */}
      <NearbyAlert />

      {/* ── Full trip route ── */}
      <TouchableOpacity
        style={styles.fullRouteBtn}
        onPress={() => Linking.openURL('https://www.google.com/maps/dir/Edinburgh/Glencoe/Fort+William/Inverness/Isle+of+Skye/Glasgow')}
        activeOpacity={0.8}
      >
        <LinearGradient colors={['#1a1a2e', '#2d2d44']} style={styles.fullRouteBtnInner}>
          <View>
            <Text style={styles.fullRouteLabel}>🗺️  Full 5-Day Route</Text>
            <Text style={styles.fullRouteSub}>Edinburgh → Highlands → Skye → Glasgow</Text>
          </View>
          <Text style={styles.fullRouteArrow}>›</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Day Routes ── */}
      <Text style={styles.sectionTitle}>DAY ROUTES</Text>
      <Text style={styles.sectionSub}>Tap to open in Google Maps with all stops</Text>

      {DAY_ROUTES.map(r => <RouteCard key={r.id} route={r} />)}

      {/* ── Navigate Home ── */}
      <Text style={[styles.sectionTitle, { marginTop: 28 }]}>ACCOMMODATIONS</Text>
      <Text style={styles.sectionSub}>Tap to get directions</Text>

      {ACCOMMODATIONS.map(acc => (
        <TouchableOpacity
          key={acc.id}
          style={styles.accCard}
          onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${acc.lat},${acc.lng}`)}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#1a1a2e', '#20203e']} style={styles.accInner}>
            <View style={styles.accIcon}>
              <Text style={{ fontSize: 22 }}>🏠</Text>
            </View>
            <View style={styles.accInfo}>
              <Text style={styles.accName}>{acc.name}</Text>
              <Text style={styles.accAddr}>{acc.address}{acc.postcode ? `, ${acc.postcode}` : ''}</Text>
              <Text style={styles.accDates}>{acc.dates}</Text>
            </View>
            <Text style={styles.accArrow}>›</Text>
          </LinearGradient>
        </TouchableOpacity>
      ))}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  // Locate btn
  locateBtn: { margin: 16, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  locateText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },

  // Full route
  fullRouteBtn: { marginHorizontal: 16, marginBottom: 8, borderRadius: 16, overflow: 'hidden' },
  fullRouteBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16 },
  fullRouteLabel: { fontSize: 15, fontWeight: '700', color: '#fff' },
  fullRouteSub: { fontSize: 12, color: '#888', marginTop: 3 },
  fullRouteArrow: { fontSize: 28, color: '#ff6b35' },

  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: '#555', letterSpacing: 2,
    paddingHorizontal: 16, marginTop: 20, marginBottom: 4,
  },
  sectionSub: { fontSize: 12, color: '#444', paddingHorizontal: 16, marginBottom: 10 },

  // Route card
  routeCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 18, overflow: 'hidden', height: 140, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
  routeMapBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  routeOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  routeAccentBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  routeContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 18 },
  routeDayCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,107,53,0.25)', borderWidth: 2, borderColor: '#ff6b35',
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  routeDayNum: { fontSize: 20, fontWeight: '900', color: '#ff6b35' },
  routeInfo: { flex: 1 },
  routeLabel: { fontSize: 15, fontWeight: '800', color: '#fff', letterSpacing: -0.2 },
  routeSub: { fontSize: 12, color: '#bbb', marginTop: 3, lineHeight: 17 },
  routeMeta: { flexDirection: 'row', gap: 6, marginTop: 8 },
  routeMetaPill: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  routeMetaText: { fontSize: 10, color: '#ccc', fontWeight: '500' },
  routeArrow: { fontSize: 32, color: '#ff6b35', fontWeight: '300', marginLeft: 8 },

  // Accommodation
  accCard: { marginHorizontal: 16, marginBottom: 10, borderRadius: 16, overflow: 'hidden' },
  accInner: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 14 },
  accIcon: { width: 44, height: 44, backgroundColor: '#2d2d44', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  accInfo: { flex: 1 },
  accName: { fontSize: 15, fontWeight: '700', color: '#fff' },
  accAddr: { fontSize: 12, color: '#aaa', marginTop: 3 },
  accDates: { fontSize: 11, color: '#ff6b35', marginTop: 2, fontWeight: '600' },
  accArrow: { fontSize: 28, color: '#ff6b35' },
});
