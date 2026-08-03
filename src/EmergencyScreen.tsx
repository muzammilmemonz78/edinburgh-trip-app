import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import {
  EMERGENCY_CONTACTS, ACCOMMODATIONS, FUEL_STATIONS, HIGHLAND_TIPS,
} from '../data/emergency';

export default function EmergencyScreen() {
  const callNumber = (num: string) => Linking.openURL(`tel:${num.replace(/\s/g, '')}`);
  const navigate = (lat: number, lng: number) =>
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);

  return (
    <ScrollView style={styles.container}>
      {/* Emergency Contacts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚨 Emergency Contacts</Text>
        {EMERGENCY_CONTACTS.map(c => (
          <TouchableOpacity key={c.id} style={styles.contactCard} onPress={() => callNumber(c.number)}>
            <Text style={styles.contactEmoji}>{c.emoji}</Text>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>{c.label}</Text>
              <Text style={styles.contactNumber}>{c.number}</Text>
              <Text style={styles.contactDesc}>{c.description}</Text>
            </View>
            <Text style={styles.callIcon}>📞</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Accommodation */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏠 Our Accommodation</Text>
        {ACCOMMODATIONS.map(a => (
          <View key={a.id} style={styles.accCard}>
            <Text style={styles.accName}>{a.name}</Text>
            <Text style={styles.accAddress}>{a.address}</Text>
            <Text style={styles.accPostcode}>{a.postcode}</Text>
            <Text style={styles.accDates}>{a.dates} · Check-in: {a.checkIn}</Text>
            <Text style={styles.accNotes}>{a.notes}</Text>
            <TouchableOpacity style={styles.navBtn} onPress={() => navigate(a.lat, a.lng)}>
              <Text style={styles.navBtnText}>Navigate Home</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Fuel stations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⛽ Fuel Stations (on route)</Text>
        {FUEL_STATIONS.map(f => (
          <TouchableOpacity key={f.id} style={styles.fuelCard} onPress={() => navigate(f.lat, f.lng)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fuelName}>{f.name}</Text>
              <Text style={styles.fuelRoute}>{f.onRoute}</Text>
            </View>
            <Text style={styles.navArrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Highland driving tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏔️ Highland Driving Tips</Text>
        <View style={styles.tipsCard}>
          {HIGHLAND_TIPS.map((tip, i) => (
            <Text key={i} style={styles.tipText}>
              {i === 0 ? '⚠️' : '•'} {tip}
            </Text>
          ))}
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 12 },
  contactCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  contactEmoji: { fontSize: 28, marginRight: 12 },
  contactInfo: { flex: 1 },
  contactLabel: { fontSize: 14, fontWeight: '600', color: '#fff' },
  contactNumber: { fontSize: 16, fontWeight: '700', color: '#ff6b35', marginTop: 2 },
  contactDesc: { fontSize: 11, color: '#888', marginTop: 2 },
  callIcon: { fontSize: 20 },
  accCard: {
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, marginBottom: 10,
    borderLeftWidth: 4, borderLeftColor: '#a855f7',
  },
  accName: { fontSize: 16, fontWeight: '700', color: '#fff' },
  accAddress: { fontSize: 13, color: '#ccc', marginTop: 4 },
  accPostcode: { fontSize: 14, fontWeight: '600', color: '#ff6b35', marginTop: 2 },
  accDates: { fontSize: 12, color: '#aaa', marginTop: 4 },
  accNotes: { fontSize: 12, color: '#888', marginTop: 4, fontStyle: 'italic' },
  navBtn: {
    marginTop: 10, backgroundColor: '#ff6b35', paddingVertical: 10,
    borderRadius: 8, alignItems: 'center',
  },
  navBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  fuelCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 10, padding: 12, marginBottom: 8,
  },
  fuelName: { fontSize: 13, fontWeight: '600', color: '#fff' },
  fuelRoute: { fontSize: 11, color: '#888', marginTop: 2 },
  navArrow: { fontSize: 18, color: '#ff6b35', fontWeight: '700' },
  tipsCard: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14 },
  tipText: { fontSize: 13, color: '#ddd', lineHeight: 22, marginBottom: 4 },
});
