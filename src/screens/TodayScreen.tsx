import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PLACES } from '../data/places';
import { ITINERARY } from '../data/itinerary';
import { DAY3, DAY4, DAY5 } from '../data/highlands';
import WeatherWidget from '../components/WeatherWidget';

// Trip dates: 6 Aug (Day 1) to 10 Aug (Day 5) 2026
const TRIP_START = new Date(2026, 7, 6); // Aug is month 7 (0-indexed)
const TRIP_DAYS = [
  { id: 1, date: '6 Aug', title: 'Arrival Day' },
  { id: 2, date: '7 Aug', title: 'Castle to Palace' },
  { id: 3, date: '8 Aug', title: 'Edinburgh to Inverness' },
  { id: 4, date: '9 Aug', title: 'Isle of Skye' },
  { id: 5, date: '10 Aug', title: 'Inverness to Glasgow' },
];

function getTripDay(): number {
  const now = new Date();
  const diff = Math.floor((now.getTime() - TRIP_START.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return -1; // Before trip
  if (diff >= 5) return 6; // After trip
  return diff + 1; // 1-5
}

function getDaysUntilTrip(): number {
  const now = new Date();
  return Math.ceil((TRIP_START.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getNextStop(dayId: number): { time: string; title: string; emoji: string } | null {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const currentTime = currentHour * 60 + currentMin;

  let stops: any[] = [];
  if (dayId <= 2) {
    const day = ITINERARY.find(d => d.id === dayId);
    if (day) stops = day.activities;
  } else if (dayId === 3) stops = DAY3.stops;
  else if (dayId === 4) stops = DAY4.stops;
  else if (dayId === 5) stops = DAY5.stops;

  for (const stop of stops) {
    const timeStr = stop.time?.split('-')[0]?.trim() || '';
    const match = timeStr.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const stopTime = parseInt(match[1]) * 60 + parseInt(match[2]);
      if (stopTime > currentTime) {
        return { time: timeStr, title: stop.title, emoji: stop.emoji || '📍' };
      }
    }
  }
  return null;
}

export default function TodayScreen() {
  const [tripDay, setTripDay] = useState(getTripDay());
  const [nextStop, setNextStop] = useState(getNextStop(tripDay));
  const navigation = useNavigation<any>();

  useEffect(() => {
    const interval = setInterval(() => {
      const day = getTripDay();
      setTripDay(day);
      setNextStop(getNextStop(day));
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const daysUntil = getDaysUntilTrip();
  const coffeeNearby = PLACES.filter(p =>
    p.categories.includes('Coffee') && p.city === 'Edinburgh'
  ).sort((a, b) => {
    const order = ['Must Visit', 'Highly Recommended', 'Worth It', 'If Time Allows'];
    return order.indexOf(a.priority) - order.indexOf(b.priority);
  }).slice(0, 4);

  const foodNearby = PLACES.filter(p =>
    p.categories.includes('Restaurant') && p.city === 'Edinburgh' && p.priority === 'Must Visit'
  ).slice(0, 3);

  const currentDayInfo = TRIP_DAYS.find(d => d.id === tripDay);

  return (
    <ScrollView style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🏴󠁧󠁢󠁳󠁣󠁴󠁿</Text>
        <Text style={styles.heroTitle}>Edinburgh Trip</Text>
        {tripDay < 1 && (
          <Text style={styles.heroCountdown}>{daysUntil} days to go!</Text>
        )}
        {tripDay >= 1 && tripDay <= 5 && (
          <Text style={styles.heroDayBadge}>Day {tripDay}: {currentDayInfo?.title}</Text>
        )}
        {tripDay > 5 && (
          <Text style={styles.heroCountdown}>Trip complete! What a time.</Text>
        )}
      </View>

      {/* What's Next card */}
      {nextStop && tripDay >= 1 && tripDay <= 5 && (
        <View style={styles.nextCard}>
          <Text style={styles.nextLabel}>WHAT'S NEXT</Text>
          <Text style={styles.nextTitle}>{nextStop.emoji} {nextStop.title}</Text>
          <Text style={styles.nextTime}>{nextStop.time}</Text>
        </View>
      )}

      {/* Countdown (before trip) */}
      {tripDay < 1 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Countdown</Text>
          <Text style={styles.countdownBig}>{daysUntil}</Text>
          <Text style={styles.cardBody}>days until Edinburgh</Text>
          <Text style={styles.cardNote}>6-10 Aug 2026 · 4 travelers</Text>
        </View>
      )}

      {/* Live Weather */}
      <WeatherWidget location={tripDay >= 3 && tripDay <= 4 ? 'Highlands' : 'Edinburgh'} />

      {/* Quick access */}
      <View style={styles.quickRow}>
        <TouchableOpacity style={styles.quickBtn}
          onPress={() => Linking.openURL('https://www.google.com/maps/search/?api=1&query=coffee+near+me')}>
          <Text style={styles.quickEmoji}>☕</Text>
          <Text style={styles.quickLabel}>Coffee</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickBtn}
          onPress={() => Linking.openURL('https://www.google.com/maps/search/?api=1&query=toilet+near+me')}>
          <Text style={styles.quickEmoji}>🚻</Text>
          <Text style={styles.quickLabel}>Toilets</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickBtn}
          onPress={() => Linking.openURL('https://www.google.com/maps/search/?api=1&query=ATM+near+me')}>
          <Text style={styles.quickEmoji}>💰</Text>
          <Text style={styles.quickLabel}>ATM</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickBtn}
          onPress={() => Linking.openURL('tel:999')}>
          <Text style={styles.quickEmoji}>🚨</Text>
          <Text style={styles.quickLabel}>Emergency</Text>
        </TouchableOpacity>
      </View>

      {/* Coffee nearby */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>☕ Best Coffee Nearby</Text>
        {coffeeNearby.map(p => (
          <TouchableOpacity key={p.id} style={styles.listItem}
            onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`)}>
            <Text style={styles.listName}>{p.name}</Text>
            <Text style={styles.listDesc}>{p.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Food must-visits */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🍽️ Must-Visit Food</Text>
        {foodNearby.map(p => (
          <TouchableOpacity key={p.id} style={styles.listItem}
            onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`)}>
            <Text style={styles.listName}>{p.name}</Text>
            <Text style={styles.listDesc}>{p.whyRecommended}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Base info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📍 Base</Text>
        <Text style={styles.cardBody}>6/20 Drummond Street, Edinburgh (6-8 Aug)</Text>
        <Text style={styles.cardBody}>Nurin Cottage, Tomatin IV13 7YW (8-10 Aug)</Text>
      </View>

      {/* Group */}
      <View style={[styles.card, { marginBottom: 12 }]}>
        <Text style={styles.cardTitle}>👥 Travelers</Text>
        <Text style={styles.cardBody}>Muz, Sej, Adwait, Vaidehi</Text>
      </View>

      {/* Emergency & Info */}
      <TouchableOpacity
        style={[styles.card, styles.emergencyCard, { marginBottom: 30 }]}
        onPress={() => navigation.navigate('Emergency')}>
        <Text style={styles.emergencyTitle}>🚨 Emergency & Highland Info</Text>
        <Text style={styles.emergencyDesc}>Contacts, fuel, accommodation, driving tips</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  hero: { alignItems: 'center', paddingVertical: 24 },
  heroEmoji: { fontSize: 48 },
  heroTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginTop: 6 },
  heroCountdown: { fontSize: 16, color: '#ff6b35', marginTop: 6 },
  heroDayBadge: {
    fontSize: 14, color: '#fff', marginTop: 8,
    backgroundColor: '#ff6b35', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12,
    fontWeight: '600', overflow: 'hidden',
  },
  nextCard: {
    backgroundColor: '#ff6b35', marginHorizontal: 16, marginBottom: 12,
    borderRadius: 14, padding: 16, alignItems: 'center',
  },
  nextLabel: { fontSize: 11, color: '#ffe0d0', fontWeight: '700', letterSpacing: 1 },
  nextTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginTop: 6 },
  nextTime: { fontSize: 14, color: '#ffe0d0', marginTop: 4 },
  card: {
    backgroundColor: '#1a1a2e', marginHorizontal: 16, marginBottom: 12,
    borderRadius: 12, padding: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#ff6b35', marginBottom: 8 },
  cardBody: { fontSize: 14, color: '#ddd', lineHeight: 20 },
  cardNote: { fontSize: 12, color: '#888', marginTop: 6 },
  countdownBig: { fontSize: 56, fontWeight: '800', color: '#ff6b35', textAlign: 'center' },
  quickRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: 16, marginBottom: 12,
  },
  quickBtn: { alignItems: 'center', padding: 12, backgroundColor: '#1a1a2e', borderRadius: 12, width: 75 },
  quickEmoji: { fontSize: 24 },
  quickLabel: { fontSize: 10, color: '#aaa', marginTop: 4 },
  listItem: { marginBottom: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#2d2d44' },
  listName: { fontSize: 14, fontWeight: '600', color: '#fff' },
  listDesc: { fontSize: 12, color: '#aaa', marginTop: 2 },
  emergencyCard: { backgroundColor: '#2d1a1a', borderWidth: 1, borderColor: '#ff4444' },
  emergencyTitle: { fontSize: 16, fontWeight: '700', color: '#ff6b35' },
  emergencyDesc: { fontSize: 12, color: '#aaa', marginTop: 4 },
});
