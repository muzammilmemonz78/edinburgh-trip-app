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
    gradient: ['#0d0a20', '#5E5CE6'] as [string, string],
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
    gradient: ['#100020', '#BF5AF2'] as [string, string],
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
    gradient: ['#001408', '#34C759'] as [string, string],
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
    gradient: ['#001020', '#5B8DEF'] as [string, string],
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
    gradient: ['#150500', '#FF6B35'] as [string, string],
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
        colors={['rgba(5,5,16,0.25)', 'rgba(5,5,16,0.82)', 'rgba(5,5,16,0.97)']}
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
        <View style={[styles.routeDayCircle, { borderColor: route.gradient[1] }]}>
          <Text style={[styles.routeDayNum, { color: route.gradient[1] }]}>{route.id}</Text>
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
          colors={['#FF7A45', '#FF5722']}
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
        <LinearGradient colors={['#0c0c1e', '#10102a']} style={styles.fullRouteBtnInner}>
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
      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>ACCOMMODATIONS</Text>
      <Text style={styles.sectionSub}>Tap to get directions</Text>

      {ACCOMMODATIONS.map(acc => (
        <TouchableOpacity
          key={acc.id}
          style={styles.accCard}
          onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${acc.lat},${acc.lng}`)}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#0c0c1e', '#10102a']} style={styles.accInner}>
            <View style={styles.accIcon}>
              <Text style={{ fontSize: 20 }}>🏠</Text>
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
  container: { flex: 1, backgroundColor: '#050510' },

  // Locate btn
  locateBtn: { margin: 20, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  locateText: { fontSize: 15, fontWeight: '700', color: '#fff', letterSpacing: 0.2 },

  // Full route
  fullRouteBtn: { marginHorizontal: 20, marginBottom: 8, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  fullRouteBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, borderRadius: 20 },
  fullRouteLabel: { fontSize: 14, fontWeight: '700', color: '#F2F2F7' },
  fullRouteSub: { fontSize: 12, color: '#8E8E93', marginTop: 3 },
  fullRouteArrow: { fontSize: 26, color: '#FF6B35' },

  sectionTitle: {
    fontSize: 11, fontWeight: '600', color: '#48484A', letterSpacing: 2.5,
    paddingHorizontal: 20, marginTop: 32, marginBottom: 4, textTransform: 'uppercase',
  },
  sectionSub: { fontSize: 12, color: '#3a3a3c', paddingHorizontal: 20, marginBottom: 12 },

  // Route card — elevated floating tile
  routeCard: {
    marginHorizontal: 20, marginBottom: 14, borderRadius: 20, overflow: 'hidden', height: 150,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 4,
  },
  routeMapBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  routeOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  routeAccentBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  routeContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 20 },
  routeDayCircle: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
    shadowColor: '#FF6B35', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 2,
  },
  routeDayNum: { fontSize: 19, fontWeight: '900' },
  routeInfo: { flex: 1 },
  routeLabel: { fontSize: 14, fontWeight: '800', color: '#F2F2F7', letterSpacing: -0.3 },
  routeSub: { fontSize: 12, color: '#8E8E93', marginTop: 3, lineHeight: 17 },
  routeMeta: { flexDirection: 'row', gap: 6, marginTop: 8 },
  routeMetaPill: { backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  routeMetaText: { fontSize: 10, color: '#8E8E93', fontWeight: '500' },
  routeArrow: { fontSize: 28, color: '#8E8E93', fontWeight: '300', marginLeft: 8 },

  // Accommodation
  accCard: {
    marginHorizontal: 20, marginBottom: 14, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  accInner: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14 },
  accIcon: { width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  accInfo: { flex: 1 },
  accName: { fontSize: 14, fontWeight: '700', color: '#F2F2F7' },
  accAddr: { fontSize: 12, color: '#8E8E93', marginTop: 3 },
  accDates: { fontSize: 11, color: '#FF6B35', marginTop: 2, fontWeight: '600' },
  accArrow: { fontSize: 26, color: '#8E8E93' },
});
