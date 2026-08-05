import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Animated, Linking, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ITINERARY } from '../data/itinerary';
import { DAY3, DAY4, DAY5 } from '../data/highlands';
import WeatherWidget from '../components/WeatherWidget';
import NearbyAlert from '../components/NearbyAlert';

const TRIP_START = new Date(2026, 7, 6); // 6 Aug 2026

const TRIP_DAYS = [
  { id: 1, date: '6 Aug', title: 'Arrival Day',            location: 'Edinburgh' as const },
  { id: 2, date: '7 Aug', title: 'Castle to Palace',        location: 'Edinburgh' as const },
  { id: 3, date: '8 Aug', title: 'Edinburgh → Inverness',   location: 'Highlands' as const },
  { id: 4, date: '9 Aug', title: 'Isle of Skye',            location: 'Skye'      as const },
  { id: 5, date: '10 Aug', title: 'Inverness → Glasgow',    location: 'Inverness' as const },
];

function getTripDay(): number {
  const diff = Math.floor((Date.now() - TRIP_START.getTime()) / 86400000);
  if (diff < 0) return -1;
  if (diff >= 5) return 6;
  return diff + 1;
}

function getDaysUntil(): number {
  return Math.ceil((TRIP_START.getTime() - Date.now()) / 86400000);
}

function getHoursUntil(): number {
  return Math.max(0, Math.floor((TRIP_START.getTime() - Date.now()) / 3600000));
}

function getNextStop(dayId: number) {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  let stops: any[] = [];
  if (dayId <= 2) {
    const day = ITINERARY.find(d => d.id === dayId);
    if (day) stops = day.activities;
  } else if (dayId === 3) stops = DAY3.stops;
  else if (dayId === 4) stops = DAY4.stops;
  else if (dayId === 5) stops = DAY5.stops;

  for (const s of stops) {
    const m = s.time?.split('-')[0]?.trim()?.match(/(\d{1,2}):(\d{2})/);
    if (m && parseInt(m[1]) * 60 + parseInt(m[2]) > cur) {
      return { time: s.time?.split('-')[0]?.trim(), title: s.title, emoji: s.emoji || '📍', type: s.type };
    }
  }
  return null;
}

const TYPE_ACCENT: Record<string, string> = {
  food: '#f59e0b', drive: '#3b82f6', transport: '#3b82f6',
  viewpoint: '#22c55e', activity: '#a855f7', show: '#ec4899',
  landmark: '#ff6b35', accommodation: '#6366f1',
};

export default function TodayScreen() {
  const [tripDay, setTripDay] = useState(getTripDay());
  const [nextStop, setNextStop] = useState(getNextStop(getTripDay()));
  const [hoursUntil, setHoursUntil] = useState(getHoursUntil());
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const navigation = useNavigation<any>();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();

    const interval = setInterval(() => {
      const d = getTripDay();
      setTripDay(d);
      setNextStop(getNextStop(d));
      setHoursUntil(getHoursUntil());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const daysUntil = getDaysUntil();
  const isDuring = tripDay >= 1 && tripDay <= 5;
  const isBefore = tripDay < 1;
  const isAfter = tripDay > 5;
  const currentDay = TRIP_DAYS.find(d => d.id === tripDay);
  const weatherLoc = isDuring ? (currentDay?.location ?? 'Edinburgh') : 'Edinburgh';
  const nextAccent = nextStop ? (TYPE_ACCENT[nextStop.type] || '#ff6b35') : '#ff6b35';

  const heroColors: [string, string, string] = isDuring
    ? ['#1f0800', '#8a2500', '#ff6b35']
    : ['#06060f', '#0f0f2e', '#1a1040'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── Hero ── */}
      <LinearGradient colors={heroColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Animated.View style={[styles.heroInner, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.flag}>🏴󠁧󠁢󠁳󠁣󠁴󠁿</Text>
          <Text style={styles.heroTitle}>Edinburgh & Highlands</Text>
          <Text style={styles.heroSub}>6 – 10 August 2026  ·  4 travellers</Text>

          {isBefore && (
            <View style={styles.countdownBox}>
              <Text style={styles.countdownBig}>{daysUntil}</Text>
              <Text style={styles.countdownUnit}>DAYS TO GO</Text>
              <Text style={styles.countdownHours}>{hoursUntil} hours</Text>
            </View>
          )}

          {isDuring && (
            <View style={styles.dayBox}>
              <Text style={styles.dayNum}>DAY {tripDay}</Text>
              <Text style={styles.dayTitle}>{currentDay?.title}</Text>
            </View>
          )}

          {isAfter && (
            <Text style={styles.doneText}>Trip complete ✓  What a time.</Text>
          )}
        </Animated.View>
      </LinearGradient>

      {/* ── What's Next ── */}
      {nextStop && isDuring && (
        <Animated.View style={[styles.nextWrap, { opacity: fadeAnim }]}>
          <LinearGradient
            colors={[nextAccent, nextAccent + 'cc']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextCard}
          >
            <Text style={styles.nextLabel}>▶  WHAT'S NEXT</Text>
            <Text style={styles.nextTitle}>{nextStop.emoji}  {nextStop.title}</Text>
            <Text style={styles.nextTime}>@ {nextStop.time}</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* ── Weather ── */}
      <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
        <Text style={styles.sectionLabel}>WEATHER</Text>
        <WeatherWidget location={weatherLoc as any} />
      </Animated.View>

      {/* ── Nearby ── */}
      {isDuring && (
        <Animated.View style={{ opacity: fadeAnim }}>
          <NearbyAlert />
        </Animated.View>
      )}

      {/* ── Quick Actions ── */}
      <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
        <Text style={styles.sectionLabel}>QUICK NAV</Text>
        <View style={styles.quickRow}>
          {[
            { emoji: '🗺️', label: 'Maps',     action: () => Linking.openURL('https://maps.google.com') },
            { emoji: '📅', label: 'Plan',     action: () => navigation.navigate('Plan') },
            { emoji: '🧭', label: 'Explore',  action: () => navigation.navigate('Explore') },
            { emoji: '🚨', label: 'Help',     action: () => navigation.navigate('Emergency') },
          ].map((b, i) => (
            <TouchableOpacity key={i} style={styles.quickBtn} onPress={b.action} activeOpacity={0.7}>
              <LinearGradient colors={['#1e1e38', '#2d2d4e']} style={styles.quickGrad}>
                <Text style={styles.quickEmoji}>{b.emoji}</Text>
                <Text style={styles.quickLabel}>{b.label}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>

      {/* ── Crew ── */}
      <Animated.View style={[styles.crewCard, { opacity: fadeAnim }]}>
        <LinearGradient colors={['#1a1a2e', '#20203e']} style={styles.crewGrad}>
          <Text style={styles.crewHeading}>👥  The Crew</Text>
          <View style={styles.crewRow}>
            {['Muz', 'Sej', 'Adwait', 'Vaidehi'].map((name, i) => (
              <LinearGradient key={i} colors={['#ff6b35', '#ff4500']} style={styles.crewPill}>
                <Text style={styles.crewName}>{name}</Text>
              </LinearGradient>
            ))}
          </View>
          <Text style={styles.crewAddr}>📍 6/20 Drummond Street, Edinburgh</Text>
        </LinearGradient>
      </Animated.View>

      {/* ── Trip timeline strip ── */}
      <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
        <Text style={styles.sectionLabel}>TRIP DAYS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TRIP_DAYS.map((d) => {
            const isPast = isDuring && d.id < tripDay;
            const isToday = isDuring && d.id === tripDay;
            return (
              <TouchableOpacity
                key={d.id}
                style={[styles.tripDayPill, isPast && styles.tripDayPast, isToday && styles.tripDayToday]}
                onPress={() => navigation.navigate('Plan')}
                activeOpacity={0.75}
              >
                {isToday ? (
                  <LinearGradient colors={['#ff6b35', '#ff4500']} style={styles.tripDayGrad}>
                    <Text style={[styles.tripDayNum, { color: '#fff' }]}>{d.id}</Text>
                    <Text style={[styles.tripDayDate, { color: 'rgba(255,255,255,0.8)' }]}>{d.date}</Text>
                    <Text style={[styles.tripDayTitle, { color: '#fff' }]} numberOfLines={1}>{d.title}</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.tripDayInner}>
                    <Text style={[styles.tripDayNum, isPast && { color: '#666' }]}>{d.id}</Text>
                    <Text style={[styles.tripDayDate, isPast && { color: '#444' }]}>{d.date}</Text>
                    <Text style={[styles.tripDayTitle, isPast && { color: '#555' }]} numberOfLines={1}>{d.title}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* ── Emergency ── */}
      <TouchableOpacity
        style={styles.emergencyBtn}
        onPress={() => navigation.navigate('Emergency')}
        activeOpacity={0.8}
      >
        <View style={styles.emergencyLeft}>
          <Text style={styles.emergencyIcon}>🚨</Text>
          <View>
            <Text style={styles.emergencyTitle}>Emergency & Highland Info</Text>
            <Text style={styles.emergencyDesc}>Contacts · Fuel stops · Driving tips</Text>
          </View>
        </View>
        <Text style={styles.emergencyArrow}>›</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  // Hero
  hero: { paddingTop: 50, paddingBottom: 40, paddingHorizontal: 24, alignItems: 'center' },
  heroInner: { alignItems: 'center', width: '100%' },
  flag: { fontSize: 54, marginBottom: 10 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5, textAlign: 'center' },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 5, letterSpacing: 0.3 },
  countdownBox: { marginTop: 24, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, paddingHorizontal: 40, paddingVertical: 16 },
  countdownBig: { fontSize: 72, fontWeight: '900', color: '#fff', lineHeight: 78 },
  countdownUnit: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.7)', letterSpacing: 3 },
  countdownHours: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  dayBox: { marginTop: 20, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12, alignItems: 'center' },
  dayNum: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.65)', letterSpacing: 2.5 },
  dayTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginTop: 2 },
  doneText: { marginTop: 20, fontSize: 16, color: 'rgba(255,255,255,0.8)', fontStyle: 'italic' },

  // What's Next
  nextWrap: { marginHorizontal: 16, marginTop: 14 },
  nextCard: { borderRadius: 16, padding: 18 },
  nextLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', letterSpacing: 2 },
  nextTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 6 },
  nextTime: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.75)', marginTop: 4 },

  // Section
  section: { marginHorizontal: 16, marginTop: 26 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#666', letterSpacing: 2, marginBottom: 12 },

  // Quick Actions
  quickRow: { flexDirection: 'row', gap: 10 },
  quickBtn: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  quickGrad: { paddingVertical: 16, alignItems: 'center', borderRadius: 16 },
  quickEmoji: { fontSize: 26 },
  quickLabel: { fontSize: 11, color: '#bbb', marginTop: 5, fontWeight: '600', letterSpacing: 0.3 },

  // Crew
  crewCard: { marginHorizontal: 16, marginTop: 24, borderRadius: 16, overflow: 'hidden' },
  crewGrad: { padding: 18, borderRadius: 16 },
  crewHeading: { fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 12 },
  crewRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  crewPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  crewName: { fontSize: 13, fontWeight: '700', color: '#fff' },
  crewAddr: { fontSize: 12, color: '#888' },

  // Trip day strip
  tripDayPill: { marginRight: 10, borderRadius: 14, overflow: 'hidden', width: 100 },
  tripDayPast: { opacity: 0.45 },
  tripDayToday: {},
  tripDayGrad: { padding: 12, borderRadius: 14 },
  tripDayInner: { padding: 12, backgroundColor: '#1a1a2e', borderRadius: 14 },
  tripDayNum: { fontSize: 22, fontWeight: '800', color: '#ff6b35' },
  tripDayDate: { fontSize: 11, color: '#aaa', marginTop: 1 },
  tripDayTitle: { fontSize: 11, fontWeight: '600', color: '#ccc', marginTop: 4 },

  // Emergency
  emergencyBtn: {
    marginHorizontal: 16, marginTop: 24, backgroundColor: '#160808',
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#ff3333',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  emergencyLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  emergencyIcon: { fontSize: 30 },
  emergencyTitle: { fontSize: 15, fontWeight: '700', color: '#ff6b35' },
  emergencyDesc: { fontSize: 12, color: '#888', marginTop: 2 },
  emergencyArrow: { fontSize: 32, color: '#ff3333', fontWeight: '300' },
});
