import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, Animated, LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ITINERARY } from '../data/itinerary';
import { DAY3, DAY4, DAY5 } from '../data/highlands';
import { ItineraryDay } from '../data/types';
import DelayTracker from '../components/DelayTracker';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

// Days 1-2 from ITINERARY, Days 3-5 from highlands
const edinburghDays: ItineraryDay[] = ITINERARY.filter(d => d.id <= 2).map(d => ({
  id: d.id,
  date: d.date,
  title: d.title,
  subtitle: d.subtitle,
  stops: d.activities.map(a => ({
    id: a.id,
    time: a.time,
    title: a.title,
    description: a.description,
    type: a.type,
    duration: a.duration,
    emoji: a.emoji,
    tips: a.tips,
  })),
}));

const fromHighland = (h: any): ItineraryDay => ({
  id: h.id,
  date: h.date,
  title: h.title,
  subtitle: h.subtitle,
  objective: h.objective,
  stops: h.stops.map((s: any) => ({
    id: s.id,
    time: s.time,
    title: s.title,
    description: s.description,
    type: s.type,
    duration: s.duration,
    emoji: s.emoji,
    tips: s.tips,
    checklist: s.checklist,
    weatherDependent: s.weatherDependent,
    delayLogic: s.delayLogic,
  })),
});

const ALL_DAYS: ItineraryDay[] = [
  ...edinburghDays,
  fromHighland(DAY3),
  fromHighland(DAY4),
  fromHighland(DAY5),
];

// ── Color palette by stop type ──
const TYPE_CONFIG: Record<string, { border: string; bg: string; label: string; dot: string }> = {
  drive:         { border: '#5B8DEF', bg: 'rgba(91,141,239,0.06)',   label: 'DRIVE',        dot: '#5B8DEF' },
  walk:          { border: '#34C759', bg: 'rgba(52,199,89,0.06)',    label: 'WALK',         dot: '#34C759' },
  transport:     { border: '#5B8DEF', bg: 'rgba(91,141,239,0.06)',   label: 'TRANSPORT',    dot: '#5B8DEF' },
  viewpoint:     { border: '#34C759', bg: 'rgba(52,199,89,0.06)',    label: 'VIEWPOINT',    dot: '#34C759' },
  food:          { border: '#FF9F0A', bg: 'rgba(255,159,10,0.06)',   label: 'FOOD',         dot: '#FF9F0A' },
  activity:      { border: '#BF5AF2', bg: 'rgba(191,90,242,0.06)',   label: 'ACTIVITY',     dot: '#BF5AF2' },
  show:          { border: '#FF375F', bg: 'rgba(255,55,95,0.06)',    label: 'SHOW',         dot: '#FF375F' },
  landmark:      { border: '#FF6B35', bg: 'rgba(255,107,53,0.06)',   label: 'LANDMARK',     dot: '#FF6B35' },
  accommodation: { border: '#5E5CE6', bg: 'rgba(94,92,230,0.06)',    label: 'STAY',         dot: '#5E5CE6' },
  checklist:     { border: '#636366', bg: 'rgba(99,99,102,0.06)',    label: 'CHECKLIST',    dot: '#636366' },
  fuel:          { border: '#FF9F0A', bg: 'rgba(255,159,10,0.06)',   label: 'FUEL',         dot: '#FF9F0A' },
};

const DEFAULT_CONFIG = { border: '#FF6B35', bg: 'rgba(255,107,53,0.06)', label: 'STOP', dot: '#FF6B35' };

function StopCard({ stop }: { stop: any }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = TYPE_CONFIG[stop.type] || DEFAULT_CONFIG;
  const hasTips = (stop.tips?.length || 0) + (stop.checklist?.length || 0) > 0;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(v => !v);
  };

  const openMaps = (q: string) => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + ' Scotland')}`);
  };

  return (
    <View>
      {/* Drive time from previous stop (inline mini-chip) */}
      {stop.drivingFromPrevious && (
        <View style={styles.miniDriveChip}>
          <View style={styles.miniDriveLine} />
          <Text style={styles.miniDriveText}>🚗 {stop.drivingFromPrevious}</Text>
          <View style={styles.miniDriveLine} />
        </View>
      )}
      <TouchableOpacity
        activeOpacity={hasTips ? 0.75 : 1}
        onPress={hasTips ? toggle : undefined}
        style={[styles.stopCard, { backgroundColor: cfg.bg, borderLeftColor: cfg.border }]}
      >
      {/* Time + type badge */}
      <View style={styles.stopMeta}>
        <Text style={[styles.stopTime, { color: cfg.border }]}>{stop.time}</Text>
        <View style={[styles.typeBadge, { backgroundColor: cfg.border + '18' }]}>
          <View style={[styles.typeDot, { backgroundColor: cfg.dot }]} />
          <Text style={[styles.typeLabel, { color: cfg.dot }]}>{cfg.label}</Text>
        </View>
        {stop.duration && (
          <View style={styles.durationPill}>
            <Text style={styles.durationText}>{stop.duration}</Text>
          </View>
        )}
        {stop.weatherDependent && <Text style={styles.weatherIcon}>🌦</Text>}
      </View>

      {/* Title + emoji */}
      <Text style={styles.stopTitle}>{stop.emoji}  {stop.title}</Text>

      {/* Description */}
      <Text style={styles.stopDesc} numberOfLines={expanded ? undefined : 2}>
        {stop.description}
      </Text>

      {/* Delay logic */}
      {stop.delayLogic && expanded && (
        <View style={styles.delayBox}>
          <Text style={styles.delayText}>⏰  {stop.delayLogic}</Text>
        </View>
      )}

      {/* Tips / Checklist */}
      {expanded && stop.tips?.map((t: string, i: number) => (
        <Text key={i} style={styles.tipText}>›  {t}</Text>
      ))}
      {expanded && stop.checklist?.map((c: string, i: number) => (
        <Text key={i} style={styles.checkText}>☐  {c}</Text>
      ))}

      {/* Expand hint */}
      {hasTips && (
        <Text style={[styles.expandHint, { color: cfg.border }]}>
          {expanded ? '▲ less' : '▼ tips & details'}
        </Text>
      )}
    </TouchableOpacity>
    </View>
  );
}

function DriveChip({ stop }: { stop: any }) {
  const isWalk = stop.type === 'walk';
  return (
    <View style={styles.driveChip}>
      <View style={[styles.driveLine, isWalk && { backgroundColor: 'rgba(52,199,89,0.2)' }]} />
      <View style={[styles.driveContent, isWalk && { borderColor: 'rgba(52,199,89,0.2)', backgroundColor: 'rgba(52,199,89,0.05)' }]}>
        <Text style={styles.driveEmoji}>{isWalk ? '🚶' : '🚗'}</Text>
        <Text style={[styles.driveText, isWalk && { color: '#34C759' }]}>{stop.title}</Text>
        {stop.duration && <Text style={[styles.driveTime, isWalk && { color: 'rgba(52,199,89,0.7)' }]}>{stop.duration}</Text>}
      </View>
      <View style={[styles.driveLine, isWalk && { backgroundColor: 'rgba(52,199,89,0.2)' }]} />
    </View>
  );
}

export default function PlanScreen() {
  const [selectedDay, setSelectedDay] = useState(0);
  const day = ALL_DAYS[selectedDay];
  const scrollRef = useRef<ScrollView>(null);

  return (
    <View style={styles.container}>
      {/* ── Day Selector ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dayPicker}
        contentContainerStyle={styles.dayPickerContent}
      >
        {ALL_DAYS.map((d, i) => (
          <TouchableOpacity
            key={d.id}
            onPress={() => {
              setSelectedDay(i);
              scrollRef.current?.scrollTo({ y: 0, animated: true });
            }}
            activeOpacity={0.75}
          >
            {selectedDay === i ? (
              <LinearGradient
                colors={['#FF7A45', '#FF5722']}
                style={[styles.dayPillActive, {
                  shadowColor: '#FF6B35',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.4,
                  shadowRadius: 8,
                  elevation: 4,
                }]}
              >
                <Text style={styles.dayNumActive}>{d.id}</Text>
                <Text style={styles.dayDateActive}>{d.date.split(' ').slice(0, 2).join(' ')}</Text>
              </LinearGradient>
            ) : (
              <View style={styles.dayPill}>
                <Text style={styles.dayNum}>{d.id}</Text>
                <Text style={styles.dayDate}>{d.date.split(' ').slice(0, 2).join(' ')}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Timeline ── */}
      <ScrollView
        ref={scrollRef}
        style={styles.timeline}
        showsVerticalScrollIndicator={false}
      >
        {/* Day header */}
        <LinearGradient colors={['#0c0c1e', '#050510']} style={styles.dayHeader}>
          <Text style={styles.dayHeaderTitle}>{day.title}</Text>
          <Text style={styles.dayHeaderSub}>{day.subtitle}</Text>
          {(day as any).objective && (
            <Text style={styles.dayObjective}>{(day as any).objective}</Text>
          )}
        </LinearGradient>

        {/* Delay tracker for driving days */}
        {day.id === 3 && <DelayTracker plannedDepartureTime="08:30" dayId={3} />}
        {day.id === 4 && <DelayTracker plannedDepartureTime="08:00" dayId={4} />}
        {day.id === 5 && <DelayTracker plannedDepartureTime="09:00" dayId={5} />}

        {/* Stops */}
        <View style={styles.stopList}>
          {day.stops.map((stop) =>
            stop.type === 'drive' || stop.type === 'walk' ? (
              <DriveChip key={stop.id} stop={stop} />
            ) : (
              <StopCard key={stop.id} stop={stop} />
            )
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },

  // Day picker
  dayPicker: { maxHeight: 84, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  dayPickerContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  dayPill: {
    width: 68, height: 60, borderRadius: 20,
    backgroundColor: 'rgba(12,12,30,0.85)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  dayPillActive: { width: 68, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontSize: 21, fontWeight: '800', color: '#3a3a3c' },
  dayNumActive: { fontSize: 21, fontWeight: '800', color: '#fff' },
  dayDate: { fontSize: 9, color: '#3a3a3c', marginTop: 1, fontWeight: '500' },
  dayDateActive: { fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1, fontWeight: '500' },

  // Day header
  dayHeader: { marginHorizontal: 20, marginTop: 16, borderRadius: 20, padding: 18, marginBottom: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  dayHeaderTitle: { fontSize: 21, fontWeight: '800', color: '#F2F2F7', letterSpacing: -0.5 },
  dayHeaderSub: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  dayObjective: { fontSize: 12, color: '#FF6B35', marginTop: 8, fontStyle: 'italic', lineHeight: 18 },

  // Timeline
  timeline: { flex: 1 },
  stopList: { paddingHorizontal: 20, paddingTop: 6 },

  // Stop card
  stopCard: {
    borderLeftWidth: 2, borderRadius: 20, padding: 18, marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  stopMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' },
  stopTime: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  typeBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, gap: 5 },
  typeDot: { width: 5, height: 5, borderRadius: 3 },
  typeLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  durationPill: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  durationText: { fontSize: 10, color: '#8E8E93', fontWeight: '500' },
  weatherIcon: { fontSize: 13 },
  stopTitle: { fontSize: 15, fontWeight: '700', color: '#F2F2F7', marginBottom: 5, letterSpacing: -0.3 },
  stopDesc: { fontSize: 13, color: '#8E8E93', lineHeight: 20 },
  delayBox: { marginTop: 8, backgroundColor: 'rgba(255,107,53,0.1)', borderRadius: 10, padding: 10 },
  delayText: { fontSize: 11, color: '#FF6B35', lineHeight: 16 },
  tipText: { fontSize: 12, color: '#8E8E93', lineHeight: 20, marginTop: 3 },
  checkText: { fontSize: 12, color: '#5B8DEF', lineHeight: 22, marginTop: 2 },
  expandHint: { fontSize: 11, fontWeight: '600', marginTop: 10, letterSpacing: 0.3 },

  // Drive chip
  driveChip: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 6, paddingHorizontal: 4,
  },
  driveLine: { flex: 1, height: 1, backgroundColor: 'rgba(91,141,239,0.2)' },
  driveContent: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(91,141,239,0.06)', paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 24, marginHorizontal: 10, gap: 8,
    borderWidth: 1, borderColor: 'rgba(91,141,239,0.2)',
  },
  driveEmoji: { fontSize: 13 },
  driveText: { fontSize: 12, color: '#5B8DEF', fontWeight: '600' },
  driveTime: { fontSize: 11, color: 'rgba(91,141,239,0.65)' },

  // Mini drive chip (inline between stops)
  miniDriveChip: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 4, paddingHorizontal: 8,
  },
  miniDriveLine: { flex: 1, height: 1, backgroundColor: 'rgba(91,141,239,0.12)' },
  miniDriveText: { fontSize: 10, color: '#5B8DEF', fontWeight: '600', marginHorizontal: 10 },
});
