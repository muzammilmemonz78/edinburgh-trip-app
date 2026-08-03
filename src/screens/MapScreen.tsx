import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { PLACES } from '../data/places';
import { ACCOMMODATIONS } from '../data/emergency';

// Pre-built Google Maps route URLs for each day
const DAY_ROUTES = [
  {
    id: 1, label: 'Day 1: Arrival',
    subtitle: 'Airport/Station to Old Town to Arthur\'s Seat',
    url: 'https://www.google.com/maps/dir/Edinburgh+Airport/Edinburgh+Waverley+Station/6+Drummond+Street+Edinburgh/The+Real+Mary+Kings+Close/Arthurs+Seat',
  },
  {
    id: 2, label: 'Day 2: Castle to Palace',
    subtitle: 'Edinburgh Castle, Royal Mile, Ghost Tour',
    url: 'https://www.google.com/maps/dir/Edinburgh+Castle/St+Giles+Cathedral/Palace+of+Holyroodhouse/Grassmarket+Edinburgh',
  },
  {
    id: 3, label: 'Day 3: Edinburgh to Inverness',
    subtitle: 'Glencoe, Ben Nevis, Loch Ness, Urquhart Castle',
    url: 'https://www.google.com/maps/dir/Edinburgh/Tyndrum/Three+Sisters+Glencoe/Fort+William/Glen+Nevis+Visitor+Centre/Fort+Augustus/Urquhart+Castle/Inverness',
  },
  {
    id: 4, label: 'Day 4: Isle of Skye',
    subtitle: 'Eilean Donan, Portree, Storr, Kilt Rock, Quiraing',
    url: 'https://www.google.com/maps/dir/Inverness/Eilean+Donan+Castle/Portree+Isle+of+Skye/Old+Man+of+Storr/Kilt+Rock+Skye/Quiraing+Skye/Sligachan+Old+Bridge/Inverness',
  },
  {
    id: 5, label: 'Day 5: Inverness to Glasgow',
    subtitle: 'House of Bruar, Pitlochry, Glasgow Airport',
    url: 'https://www.google.com/maps/dir/Inverness/House+of+Bruar/Pitlochry/Glasgow+Airport',
  },
];

export default function MapScreen() {
  const openRoute = (url: string) => Linking.openURL(url);
  const openPlace = (name: string) => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' Edinburgh Scotland')}`);
  };
  const locateMe = () => {
    Linking.openURL('https://www.google.com/maps/@0,0,15z');
  };

  const mustVisitPlaces = PLACES.filter(p => p.priority === 'Must Visit' && p.city === 'Edinburgh').slice(0, 8);

  return (
    <ScrollView style={styles.container}>
      {/* Locate me */}
      <TouchableOpacity style={styles.locateBtn} onPress={locateMe}>
        <Text style={styles.locateEmoji}>📍</Text>
        <Text style={styles.locateText}>Open Google Maps (My Location)</Text>
      </TouchableOpacity>

      {/* Day routes */}
      <Text style={styles.sectionTitle}>🗺️ Day Routes</Text>
      <Text style={styles.sectionSub}>Tap to open full route in Google Maps</Text>
      {DAY_ROUTES.map(route => (
        <TouchableOpacity key={route.id} style={styles.routeCard}
          onPress={() => openRoute(route.url)}>
          <View style={styles.routeDay}>
            <Text style={styles.routeDayNum}>{route.id}</Text>
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeLabel}>{route.label}</Text>
            <Text style={styles.routeSub}>{route.subtitle}</Text>
          </View>
          <Text style={styles.routeArrow}>→</Text>
        </TouchableOpacity>
      ))}

      {/* Quick navigate: accommodation */}
      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>🏠 Navigate Home</Text>
      {ACCOMMODATIONS.map(acc => (
        <TouchableOpacity key={acc.id} style={styles.accCard}
          onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${acc.lat},${acc.lng}`)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.accName}>{acc.name}</Text>
            <Text style={styles.accAddr}>{acc.address}, {acc.postcode}</Text>
            <Text style={styles.accDates}>{acc.dates}</Text>
          </View>
          <Text style={styles.routeArrow}>→</Text>
        </TouchableOpacity>
      ))}

      {/* Must-visit quick links */}
      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>⭐ Must Visit</Text>
      <View style={styles.placesGrid}>
        {mustVisitPlaces.map(p => (
          <TouchableOpacity key={p.id} style={styles.placeChip}
            onPress={() => openPlace(p.name)}>
            <Text style={styles.placeChipText}>{p.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', paddingHorizontal: 16 },
  locateBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#ff6b35', borderRadius: 14, paddingVertical: 16, marginTop: 16,
  },
  locateEmoji: { fontSize: 20, marginRight: 10 },
  locateText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginTop: 24, marginBottom: 4 },
  sectionSub: { fontSize: 12, color: '#888', marginBottom: 12 },
  routeCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  routeDay: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#ff6b35',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  routeDayNum: { fontSize: 18, fontWeight: '800', color: '#fff' },
  routeInfo: { flex: 1 },
  routeLabel: { fontSize: 14, fontWeight: '600', color: '#fff' },
  routeSub: { fontSize: 11, color: '#aaa', marginTop: 2 },
  routeArrow: { fontSize: 20, color: '#ff6b35', fontWeight: '700' },
  accCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  accName: { fontSize: 14, fontWeight: '600', color: '#fff' },
  accAddr: { fontSize: 11, color: '#aaa', marginTop: 2 },
  accDates: { fontSize: 10, color: '#ff6b35', marginTop: 2 },
  placesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  placeChip: {
    backgroundColor: '#1a1a2e', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 10,
  },
  placeChipText: { fontSize: 12, color: '#fff', fontWeight: '500' },
});
