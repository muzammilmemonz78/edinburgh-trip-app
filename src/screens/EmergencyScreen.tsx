import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  EMERGENCY_CONTACTS,
  ACCOMMODATIONS,
  FUEL_STATIONS,
  HIGHLAND_TIPS,
} from '../data/emergency';

function ContactCard({ contact }: { contact: typeof EMERGENCY_CONTACTS[0] }) {
  const isEmergency = contact.number === '999';

  return (
    <TouchableOpacity
      style={styles.contactCard}
      onPress={() => Linking.openURL(`tel:${contact.number}`)}
      activeOpacity={0.8}
    >
      {isEmergency && <View style={styles.emergencyStrip} />}
      <View style={styles.contactInner}>
        <Text style={styles.contactEmoji}>{contact.emoji}</Text>
        <View style={styles.contactInfo}>
          <Text style={styles.contactLabel}>{contact.label}</Text>
          <Text style={styles.contactDesc}>{contact.description}</Text>
        </View>
        <View style={[styles.numberPill, isEmergency && styles.numberPillRed]}>
          <Text style={[styles.numberText, isEmergency && styles.numberTextRed]}>
            {contact.number}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function AccCard({ acc }: { acc: typeof ACCOMMODATIONS[0] }) {
  const openMaps = () => {
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${acc.lat},${acc.lng}`);
  };

  return (
    <View style={styles.accCard}>
      <View style={styles.accStrip} />
      <View style={styles.accInner}>
        <View>
          <Text style={styles.accName}>{acc.name}</Text>
          <Text style={styles.accAddress}>{acc.address}</Text>
          <Text style={styles.accPostcode}>{acc.postcode}</Text>
          <View style={styles.accMeta}>
            <View style={styles.accDatePill}>
              <Text style={styles.accDateText}>{acc.dates}</Text>
            </View>
            <Text style={styles.accCheckin}>Check-in {acc.checkIn}</Text>
          </View>
          {acc.notes && <Text style={styles.accNotes}>{acc.notes}</Text>}
        </View>
        <TouchableOpacity onPress={openMaps} style={styles.dirBtn} activeOpacity={0.8}>
          <LinearGradient colors={['#ff6b35', '#ff4500']} style={styles.dirBtnGrad}>
            <Text style={styles.dirBtnText}>Directions</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function FuelCard({ station }: { station: typeof FUEL_STATIONS[0] }) {
  return (
    <TouchableOpacity
      style={styles.fuelCard}
      onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`)}
      activeOpacity={0.8}
    >
      <Text style={styles.fuelEmoji}>⛽</Text>
      <View style={styles.fuelInfo}>
        <Text style={styles.fuelName}>{station.name}</Text>
        <Text style={styles.fuelLocation}>{station.location}</Text>
        <Text style={styles.fuelRoute}>{station.onRoute}</Text>
      </View>
      <Text style={styles.fuelArrow}>›</Text>
    </TouchableOpacity>
  );
}

export default function EmergencyScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <LinearGradient colors={['#200000', '#160000', '#0f0f1a']} style={styles.header}>
        <Text style={styles.headerIcon}>🚨</Text>
        <Text style={styles.headerTitle}>Emergency & Info</Text>
        <Text style={styles.headerSub}>Contacts, accommodation, fuel, Highland safety</Text>
      </LinearGradient>

      {/* ── Emergency Contacts ── */}
      <Text style={styles.sectionTitle}>EMERGENCY CONTACTS</Text>
      {EMERGENCY_CONTACTS.map(c => <ContactCard key={c.id} contact={c} />)}

      {/* ── Accommodations ── */}
      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>ACCOMMODATION</Text>
      {ACCOMMODATIONS.map(a => <AccCard key={a.id} acc={a} />)}

      {/* ── Fuel Stations ── */}
      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>FUEL STOPS</Text>
      <Text style={styles.sectionSub}>Tap to get directions</Text>
      {FUEL_STATIONS.map(f => <FuelCard key={f.id} station={f} />)}

      {/* ── Highland Tips ── */}
      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>HIGHLAND DRIVING RULES</Text>
      <View style={styles.tipsCard}>
        {HIGHLAND_TIPS.map((tip, i) => (
          <View key={i} style={[styles.tipRow, i < HIGHLAND_TIPS.length - 1 && styles.tipDivider]}>
            <View style={styles.tipBullet}>
              <Text style={styles.tipBulletText}>{i + 1}</Text>
            </View>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 48 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  // Header
  header: { padding: 24, paddingTop: 28, alignItems: 'center' },
  headerIcon: { fontSize: 44, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: '#888', marginTop: 4, textAlign: 'center' },

  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: '#555', letterSpacing: 2,
    marginHorizontal: 16, marginTop: 20, marginBottom: 8,
  },
  sectionSub: { fontSize: 12, color: '#444', marginHorizontal: 16, marginBottom: 8 },

  // Contact card
  contactCard: {
    marginHorizontal: 16, marginBottom: 8, backgroundColor: '#1a1a2e',
    borderRadius: 16, overflow: 'hidden',
  },
  emergencyStrip: { height: 3, backgroundColor: '#ff3333' },
  contactInner: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  contactEmoji: { fontSize: 26, width: 36, textAlign: 'center' },
  contactInfo: { flex: 1 },
  contactLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  contactDesc: { fontSize: 12, color: '#888', marginTop: 2 },
  numberPill: { backgroundColor: '#2d2d44', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  numberPillRed: { backgroundColor: '#ff333322', borderWidth: 1, borderColor: '#ff3333' },
  numberText: { fontSize: 14, fontWeight: '800', color: '#ccc', letterSpacing: 0.5 },
  numberTextRed: { color: '#ff3333' },

  // Accommodation
  accCard: {
    marginHorizontal: 16, marginBottom: 10, backgroundColor: '#1a1a2e',
    borderRadius: 16, overflow: 'hidden',
  },
  accStrip: { height: 3, backgroundColor: '#a855f7' },
  accInner: { padding: 16 },
  accName: { fontSize: 16, fontWeight: '700', color: '#fff' },
  accAddress: { fontSize: 13, color: '#bbb', marginTop: 4 },
  accPostcode: { fontSize: 14, fontWeight: '600', color: '#ff6b35', marginTop: 2 },
  accMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  accDatePill: { backgroundColor: '#a855f722', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  accDateText: { fontSize: 11, fontWeight: '700', color: '#a855f7' },
  accCheckin: { fontSize: 12, color: '#888' },
  accNotes: { fontSize: 12, color: '#777', marginTop: 6, fontStyle: 'italic', lineHeight: 17 },
  dirBtn: { marginTop: 12, borderRadius: 12, overflow: 'hidden' },
  dirBtnGrad: { paddingVertical: 11, alignItems: 'center', borderRadius: 12 },
  dirBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  // Fuel
  fuelCard: {
    marginHorizontal: 16, marginBottom: 8, backgroundColor: '#1a1a2e',
    borderRadius: 14, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12,
  },
  fuelEmoji: { fontSize: 24 },
  fuelInfo: { flex: 1 },
  fuelName: { fontSize: 14, fontWeight: '700', color: '#fff' },
  fuelLocation: { fontSize: 12, color: '#aaa', marginTop: 2 },
  fuelRoute: { fontSize: 11, color: '#f97316', marginTop: 2, fontWeight: '500' },
  fuelArrow: { fontSize: 24, color: '#f97316' },

  // Tips
  tipsCard: {
    marginHorizontal: 16, backgroundColor: '#1a1a2e', borderRadius: 16, padding: 4, overflow: 'hidden',
  },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 12 },
  tipDivider: { borderBottomWidth: 1, borderBottomColor: '#2d2d44' },
  tipBullet: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#ff6b3522', alignItems: 'center', justifyContent: 'center',
    marginTop: 1,
  },
  tipBulletText: { fontSize: 11, fontWeight: '700', color: '#ff6b35' },
  tipText: { flex: 1, fontSize: 13, color: '#ccc', lineHeight: 20 },
});
