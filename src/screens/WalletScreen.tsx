import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { BOOKINGS, Booking, BookingType } from '../data/bookings';

const MAPS_KEY = 'AIzaSyCdPDZIxHKKNrxsss10BAY-KfHt5rSJ8Lw';

function thumbMapUrl(lat: number, lng: number) {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=200x200&scale=2&maptype=roadmap&style=element:geometry%7Ccolor:0x1a1a2e&style=feature:road%7Celement:geometry%7Ccolor:0x2d2d44&style=feature:water%7Celement:geometry%7Ccolor:0x0a0a18&style=element:labels.text.fill%7Ccolor:0xff6b35&markers=color:0xff6b35%7C${lat},${lng}&key=${MAPS_KEY}`;
}

const TYPE_CONFIG: Record<BookingType, { emoji: string; gradient: [string, string]; accent: string; label: string }> = {
  Flight:        { emoji: '✈️',  gradient: ['#060e1e', '#0e2145'], accent: '#5B8DEF', label: 'FLIGHTS & TRAVEL' },
  Accommodation: { emoji: '🏠',  gradient: ['#060e0c', '#0e2118'], accent: '#34C759', label: 'ACCOMMODATION'    },
  Activity:      { emoji: '🎭',  gradient: ['#0e0616', '#221040'], accent: '#BF5AF2', label: 'ACTIVITIES'       },
  Transport:     { emoji: '🚗',  gradient: ['#0e0e00', '#221c00'], accent: '#FF9F0A', label: 'TRANSPORT'        },
};

const BOOKING_ORDER: BookingType[] = ['Flight', 'Accommodation', 'Activity', 'Transport'];

function BookingCard({ booking }: { booking: Booking }) {
  const [mapError, setMapError] = useState(false);
  const cfg = TYPE_CONFIG[booking.type];
  const hasMap = booking.lat !== undefined && booking.lng !== undefined && !mapError;

  const openMaps = () => {
    if (booking.lat && booking.lng) {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${booking.lat},${booking.lng}`);
    } else if (booking.address) {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.address)}`);
    }
  };

  const openTicket = () => {
    if (booking.ticketUrl) Linking.openURL(booking.ticketUrl);
  };

  const openDoc = () => {
    if (booking.documentUrl) Linking.openURL(booking.documentUrl);
  };

  return (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={openMaps}
      activeOpacity={0.85}
    >
      {/* Accent strip — 2px, thinner and more refined */}
      <View style={[styles.accentStrip, { backgroundColor: cfg.accent }]} />

      <View style={styles.cardInner}>
        {/* Left: info */}
        <View style={styles.cardLeft}>
          <Text style={styles.cardTitle}>{booking.title}</Text>

          {/* Date + Time */}
          <View style={styles.dateRow}>
            <View style={[styles.dateBadge, { backgroundColor: cfg.accent + '18' }]}>
              <Text style={[styles.dateText, { color: cfg.accent }]}>{booking.date}</Text>
            </View>
            {booking.time && (
              <View style={styles.timeBadge}>
                <Text style={styles.timeText}>{booking.time}</Text>
              </View>
            )}
          </View>

          {/* Provider */}
          {booking.provider && (
            <Text style={styles.provider}>{booking.provider}</Text>
          )}

          {/* Address */}
          {booking.address && (
            <TouchableOpacity onPress={openMaps} activeOpacity={0.7}>
              <Text style={styles.address}>📍 {booking.address}</Text>
            </TouchableOpacity>
          )}

          {/* Confirmation */}
          {booking.confirmationNumber && (
            <View style={styles.confRow}>
              <Text style={styles.confLabel}>REF</Text>
              <Text style={styles.confNum}>{booking.confirmationNumber}</Text>
            </View>
          )}

          {/* Notes */}
          {booking.notes && (
            <Text style={styles.notes}>{booking.notes}</Text>
          )}

          {/* Action buttons */}
          <View style={styles.btnRow}>
            {booking.ticketUrl && (
              <TouchableOpacity style={styles.actionBtn} onPress={openTicket} activeOpacity={0.8}>
                <LinearGradient colors={['#FF7A45', '#FF5722']} style={styles.actionBtnGrad}>
                  <Text style={styles.actionBtnText}>Tickets</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
            {booking.documentUrl ? (
              <TouchableOpacity style={styles.actionBtn} onPress={openDoc} activeOpacity={0.8}>
                <View style={styles.actionBtnOutline}>
                  <Text style={styles.actionBtnOutlineText}>📄 Doc</Text>
                </View>
              </TouchableOpacity>
            ) : null}
            {(booking.lat || booking.address) && (
              <TouchableOpacity style={styles.actionBtn} onPress={openMaps} activeOpacity={0.8}>
                <View style={styles.actionBtnOutline}>
                  <Text style={styles.actionBtnOutlineText}>🗺️ Directions</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Right: map thumbnail */}
        {hasMap && (
          <View style={styles.mapThumb}>
            <Image
              source={{ uri: thumbMapUrl(booking.lat!, booking.lng!) }}
              style={styles.mapImg}
              onError={() => setMapError(true)}
            />
            <LinearGradient
              colors={['transparent', 'rgba(5,5,16,0.6)']}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function WalletScreen() {
  const grouped = BOOKING_ORDER.reduce((acc, type) => {
    acc[type] = BOOKINGS.filter(b => b.type === type);
    return acc;
  }, {} as Record<BookingType, Booking[]>);

  const totalBookings = BOOKINGS.length;
  const navigation = useNavigation<any>();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient colors={['#0a0618', '#050510']} style={styles.header}>
        <Text style={styles.headerTitle}>Trip Bookings</Text>
        <Text style={styles.headerSub}>{totalBookings} bookings · 6–10 Aug 2026</Text>
      </LinearGradient>

      {/* Show Tickets button */}
      <TouchableOpacity
        style={styles.ticketsBtn}
        onPress={() => navigation.navigate('Tickets')}
        activeOpacity={0.85}
      >
        <LinearGradient colors={['#FF7A45', '#FF5722']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ticketsBtnGrad}>
          <Text style={styles.ticketsBtnEmoji}>🎟️</Text>
          <View style={styles.ticketsBtnText}>
            <Text style={styles.ticketsBtnTitle}>Show Tickets</Text>
            <Text style={styles.ticketsBtnSub}>View all tickets instantly</Text>
          </View>
          <Text style={styles.ticketsBtnArrow}>›</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Sections */}
      {BOOKING_ORDER.map(type => {
        const items = grouped[type];
        if (!items.length) return null;
        const cfg = TYPE_CONFIG[type];

        return (
          <View key={type} style={styles.section}>
            {/* Section header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionEmoji}>{cfg.emoji}</Text>
              <Text style={[styles.sectionLabel, { color: cfg.accent }]}>{cfg.label}</Text>
              <View style={[styles.sectionCount, { backgroundColor: cfg.accent + '18' }]}>
                <Text style={[styles.sectionCountText, { color: cfg.accent }]}>{items.length}</Text>
              </View>
            </View>

            {/* Cards */}
            {items.map(b => <BookingCard key={b.id} booking={b} />)}
          </View>
        );
      })}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },

  // Header
  header: { padding: 20, paddingTop: 26, paddingBottom: 20 },
  headerTitle: { fontSize: 27, fontWeight: '800', color: '#F2F2F7', letterSpacing: -1 },
  headerSub: { fontSize: 13, color: '#8E8E93', marginTop: 4 },

  // Tickets button
  ticketsBtn: { marginHorizontal: 20, marginBottom: 12, borderRadius: 14, overflow: 'hidden' },
  ticketsBtnGrad: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14 },
  ticketsBtnEmoji: { fontSize: 24, marginRight: 12 },
  ticketsBtnText: { flex: 1 },
  ticketsBtnTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  ticketsBtnSub: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 1 },
  ticketsBtnArrow: { fontSize: 26, color: 'rgba(255,255,255,0.45)', fontWeight: '300' },

  // Section
  section: { marginTop: 8 },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    gap: 10,
  },
  sectionEmoji: { fontSize: 18 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 2, flex: 1, textTransform: 'uppercase' },
  sectionCount: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  sectionCountText: { fontSize: 12, fontWeight: '700' },

  // Booking card
  bookingCard: {
    marginHorizontal: 20, marginBottom: 14,
    backgroundColor: 'rgba(12,12,30,0.85)', borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 3,
  },
  accentStrip: { height: 2 },
  cardInner: { flexDirection: 'row', padding: 18 },
  cardLeft: { flex: 1, marginRight: 8 },

  cardTitle: { fontSize: 15, fontWeight: '700', color: '#F2F2F7', letterSpacing: -0.3, marginBottom: 8 },

  dateRow: { flexDirection: 'row', gap: 6, marginBottom: 6, alignItems: 'center' },
  dateBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  dateText: { fontSize: 11, fontWeight: '700' },
  timeBadge: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  timeText: { fontSize: 11, color: '#8E8E93', fontWeight: '600' },

  provider: { fontSize: 12, color: '#8E8E93', marginBottom: 4 },
  address: { fontSize: 12, color: '#5B8DEF', marginBottom: 4, lineHeight: 17 },

  confRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  confLabel: { fontSize: 9, fontWeight: '700', color: '#48484A', letterSpacing: 1 },
  confNum: { fontSize: 12, color: '#34C759', fontFamily: 'monospace', fontWeight: '600' },

  notes: { fontSize: 12, color: '#636366', lineHeight: 17, marginTop: 4, marginBottom: 6 },

  btnRow: { flexDirection: 'row', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  actionBtn: { borderRadius: 10, overflow: 'hidden' },
  actionBtnGrad: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  actionBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  actionBtnOutline: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  actionBtnOutlineText: { fontSize: 12, fontWeight: '600', color: '#8E8E93' },

  // Map thumbnail
  mapThumb: { width: 88, height: 88, borderRadius: 14, overflow: 'hidden', alignSelf: 'flex-start' },
  mapImg: { width: 88, height: 88 },
});
