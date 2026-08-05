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
          <LinearGradient colors={['#FF7A45', '#FF5722']} style={styles.dirBtnGrad}>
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
      <LinearGradient colors={['#140000', '#0a0000', '#050510']} style={styles.header}>
        <Text style={styles.headerIcon}>🚨</Text>
        <Text style={styles.headerTitle}>Emergency & Info</Text>
        <Text style={styles.headerSub}>Contacts, accommodation, fuel, Highland safety</Text>
      </LinearGradient>

      {/* ── Emergency Contacts ── */}
      <Text style={styles.sectionTitle}>EMERGENCY CONTACTS</Text>
      {EMERGENCY_CONTACTS.map(c => <ContactCard key={c.id} contact={c} />)}

      {/* ── Accommodations ── */}
      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>ACCOMMODATION</Text>
      {ACCOMMODATIONS.map(a => <AccCard key={a.id} acc={a} />)}

      {/* ── Fuel Stations ── */}
      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>FUEL STOPS</Text>
      <Text style={styles.sectionSub}>Tap to get directions</Text>
      {FUEL_STATIONS.map(f => <FuelCard key={f.id} station={f} />)}

      {/* ── Highland Tips ── */}
      <Text style={[styles.sectionTitle, { marginTop: 32 }]}>HIGHLAND DRIVING RULES</Text>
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
  container: { flex: 1, backgroundColor: '#050510' },

  // Header
  header: { padding: 24, paddingTop: 30, alignItems: 'center' },
  headerIcon: { fontSize: 40, marginBottom: 10 },
  headerTitle: { fontSize: 23, fontWeight: '800', color: '#F2F2F7', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: '#8E8E93', marginTop: 4, textAlign: 'center' },

  sectionTitle: {
    fontSize: 11, fontWeight: '600', color: '#48484A', letterSpacing: 2.5,
    marginHorizontal: 20, marginTop: 32, marginBottom: 10, textTransform: 'uppercase',
  },
  sectionSub: { fontSize: 12, color: '#3a3a3c', marginHorizontal: 20, marginBottom: 10 },

  // Contact card
  contactCard: {
    marginHorizontal: 20, marginBottom: 10, backgroundColor: 'rgba(12,12,30,0.85)',
    borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  emergencyStrip: { height: 2, backgroundColor: '#FF453A' },
  contactInner: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14 },
  contactEmoji: { fontSize: 24, width: 34, textAlign: 'center' },
  contactInfo: { flex: 1 },
  contactLabel: { fontSize: 14, fontWeight: '700', color: '#F2F2F7' },
  contactDesc: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  numberPill: {
    backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  numberPillRed: { backgroundColor: 'rgba(255,69,58,0.1)', borderColor: 'rgba(255,69,58,0.3)' },
  numberText: { fontSize: 13, fontWeight: '800', color: '#8E8E93', letterSpacing: 0.5 },
  numberTextRed: { color: '#FF453A' },

  // Accommodation
  accCard: {
    marginHorizontal: 20, marginBottom: 14, backgroundColor: 'rgba(12,12,30,0.85)',
    borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  accStrip: { height: 2, backgroundColor: '#BF5AF2' },
  accInner: { padding: 18 },
  accName: { fontSize: 15, fontWeight: '700', color: '#F2F2F7' },
  accAddress: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  accPostcode: { fontSize: 13, fontWeight: '600', color: '#FF6B35', marginTop: 2 },
  accMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  accDatePill: { backgroundColor: 'rgba(191,90,242,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  accDateText: { fontSize: 11, fontWeight: '700', color: '#BF5AF2' },
  accCheckin: { fontSize: 12, color: '#8E8E93' },
  accNotes: { fontSize: 12, color: '#636366', marginTop: 6, fontStyle: 'italic', lineHeight: 17 },
  dirBtn: { marginTop: 14, borderRadius: 14, overflow: 'hidden' },
  dirBtnGrad: { paddingVertical: 12, alignItems: 'center', borderRadius: 14 },
  dirBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  // Fuel
  fuelCard: {
    marginHorizontal: 20, marginBottom: 10, backgroundColor: 'rgba(12,12,30,0.85)',
    borderRadius: 20, flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  fuelEmoji: { fontSize: 22 },
  fuelInfo: { flex: 1 },
  fuelName: { fontSize: 14, fontWeight: '700', color: '#F2F2F7' },
  fuelLocation: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  fuelRoute: { fontSize: 11, color: '#FF9F0A', marginTop: 2, fontWeight: '500' },
  fuelArrow: { fontSize: 22, color: '#8E8E93' },

  // Tips
  tipsCard: {
    marginHorizontal: 20, backgroundColor: 'rgba(12,12,30,0.85)', borderRadius: 20,
    overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 18, gap: 14 },
  tipDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  tipBullet: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(255,107,53,0.12)', alignItems: 'center', justifyContent: 'center',
    marginTop: 1,
  },
  tipBulletText: { fontSize: 11, fontWeight: '700', color: '#FF6B35' },
  tipText: { flex: 1, fontSize: 13, color: '#8E8E93', lineHeight: 20 },
});
