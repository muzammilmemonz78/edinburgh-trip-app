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
  drive:         { border: '#3b82f6', bg: '#0d1625', label: 'DRIVE',        dot: '#3b82f6' },
  walk:          { border: '#22c55e', bg: '#0d1f0d', label: 'WALK',         dot: '#22c55e' },
  transport:     { border: '#3b82f6', bg: '#0d1625', label: 'TRANSPORT',    dot: '#3b82f6' },
  viewpoint:     { border: '#22c55e', bg: '#0d1f0d', label: 'VIEWPOINT',    dot: '#22c55e' },
  food:          { border: '#f59e0b', bg: '#1f1800', label: 'FOOD',         dot: '#f59e0b' },
  activity:      { border: '#a855f7', bg: '#170d20', label: 'ACTIVITY',     dot: '#a855f7' },
  show:          { border: '#ec4899', bg: '#1f0d16', label: 'SHOW',         dot: '#ec4899' },
  landmark:      { border: '#ff6b35', bg: '#200c00', label: 'LANDMARK',     dot: '#ff6b35' },
  accommodation: { border: '#6366f1', bg: '#0f0f25', label: 'STAY',         dot: '#6366f1' },
  checklist:     { border: '#64748b', bg: '#111827', label: 'CHECKLIST',    dot: '#64748b' },
  fuel:          { border: '#f97316', bg: '#1a0e00', label: 'FUEL',         dot: '#f97316' },
};

const DEFAULT_CONFIG = { border: '#ff6b35', bg: '#1a1a2e', label: 'STOP', dot: '#ff6b35' };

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
        <View style={[styles.typeBadge, { backgroundColor: cfg.border + '22' }]}>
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
      <View style={[styles.driveLine, isWalk && { backgroundColor: '#22c55e33' }]} />
      <View style={[styles.driveContent, isWalk && { borderColor: '#22c55e33', backgroundColor: '#0d1f0d' }]}>
        <Text style={styles.driveEmoji}>{isWalk ? '🚶' : '🚗'}</Text>
        <Text style={[styles.driveText, isWalk && { color: '#7de59c' }]}>{stop.title}</Text>
        {stop.duration && <Text style={[styles.driveTime, isWalk && { color: '#4aa56b' }]}>{stop.duration}</Text>}
      </View>
      <View style={[styles.driveLine, isWalk && { backgroundColor: '#22c55e33' }]} />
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
              <LinearGradient colors={['#ff6b35', '#ff4500']} style={styles.dayPillActive}>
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
        <LinearGradient colors={['#1a1a2e', '#0f0f1a']} style={styles.dayHeader}>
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
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  // Day picker
  dayPicker: { maxHeight: 78, borderBottomWidth: 1, borderBottomColor: '#1e1e38' },
  dayPickerContent: { paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  dayPill: {
    width: 62, height: 58, borderRadius: 16,
    backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center',
  },
  dayPillActive: { width: 62, height: 58, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontSize: 22, fontWeight: '800', color: '#444' },
  dayNumActive: { fontSize: 22, fontWeight: '800', color: '#fff' },
  dayDate: { fontSize: 9, color: '#444', marginTop: 1, fontWeight: '500' },
  dayDateActive: { fontSize: 9, color: 'rgba(255,255,255,0.8)', marginTop: 1, fontWeight: '500' },

  // Day header
  dayHeader: { marginHorizontal: 16, marginTop: 14, borderRadius: 16, padding: 16, marginBottom: 6 },
  dayHeaderTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  dayHeaderSub: { fontSize: 13, color: '#aaa', marginTop: 4 },
  dayObjective: { fontSize: 12, color: '#ff6b35', marginTop: 8, fontStyle: 'italic', lineHeight: 18 },

  // Timeline
  timeline: { flex: 1 },
  stopList: { paddingHorizontal: 16, paddingTop: 6 },

  // Stop card
  stopCard: {
    borderLeftWidth: 3, borderRadius: 14, padding: 14, marginBottom: 10,
  },
  stopMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' },
  stopTime: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  typeBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 5 },
  typeDot: { width: 6, height: 6, borderRadius: 3 },
  typeLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  durationPill: { backgroundColor: '#2d2d44', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  durationText: { fontSize: 10, color: '#888', fontWeight: '500' },
  weatherIcon: { fontSize: 14 },
  stopTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 5, letterSpacing: -0.2 },
  stopDesc: { fontSize: 13, color: '#bbb', lineHeight: 19 },
  delayBox: { marginTop: 8, backgroundColor: '#ff6b3522', borderRadius: 8, padding: 8 },
  delayText: { fontSize: 11, color: '#ff6b35', lineHeight: 16 },
  tipText: { fontSize: 12, color: '#aaa', lineHeight: 20, marginTop: 3 },
  checkText: { fontSize: 12, color: '#88ccff', lineHeight: 22, marginTop: 2 },
  expandHint: { fontSize: 11, fontWeight: '600', marginTop: 8, letterSpacing: 0.3 },

  // Drive chip
  driveChip: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 8, paddingHorizontal: 4,
  },
  driveLine: { flex: 1, height: 1, backgroundColor: '#3b82f633' },
  driveContent: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0d1625', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, marginHorizontal: 10, gap: 8,
    borderWidth: 1, borderColor: '#3b82f633',
  },
  driveEmoji: { fontSize: 14 },
  driveText: { fontSize: 12, color: '#7db4f5', fontWeight: '600' },
  driveTime: { fontSize: 11, color: '#4a7ab5' },

  // Mini drive chip (inline between stops)
  miniDriveChip: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 4, paddingHorizontal: 8,
  },
  miniDriveLine: { flex: 1, height: 1, backgroundColor: '#3b82f622' },
  miniDriveText: { fontSize: 10, color: '#5a8abf', fontWeight: '600', marginHorizontal: 10 },
});
