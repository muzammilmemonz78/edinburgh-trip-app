import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { ITINERARY } from '../data/itinerary';
import { DAY3, DAY4, DAY5 } from '../data/highlands';
import { ItineraryDay } from '../data/types';
import DelayTracker from '../components/DelayTracker';

// Only take Days 1-2 from itinerary.ts (Days 3-4 in itinerary.ts are old placeholders)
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

const highlandToItinerary = (hDay: any): ItineraryDay => ({
  id: hDay.id,
  date: hDay.date,
  title: hDay.title,
  subtitle: hDay.subtitle,
  objective: hDay.objective,
  stops: hDay.stops.map((s: any) => ({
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
  highlandToItinerary(DAY3),
  highlandToItinerary(DAY4),
  highlandToItinerary(DAY5),
];

// Colour coding by stop type
const TYPE_COLORS: Record<string, { bg: string; border: string }> = {
  drive: { bg: '#1a2233', border: '#3b82f6' },
  viewpoint: { bg: '#1a2e1a', border: '#22c55e' },
  food: { bg: '#2e2a1a', border: '#f59e0b' },
  activity: { bg: '#2a1a2e', border: '#a855f7' },
  accommodation: { bg: '#1a1a2e', border: '#6366f1' },
  show: { bg: '#2e1a2a', border: '#ec4899' },
  landmark: { bg: '#2e2a1a', border: '#f59e0b' },
  transport: { bg: '#1a2233', border: '#3b82f6' },
  checklist: { bg: '#1a1a2e', border: '#888' },
  fuel: { bg: '#2e2a1a', border: '#f97316' },
};

export default function PlanScreen() {
  const [selectedDay, setSelectedDay] = useState(0);
  const day = ALL_DAYS[selectedDay];

  const openInMaps = (title: string) => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title + ' Scotland')}`);
  };

  return (
    <View style={styles.container}>
      {/* Day selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayPicker}>
        {ALL_DAYS.map((d, i) => (
          <TouchableOpacity
            key={`day-${d.id}`}
            style={[styles.dayPill, selectedDay === i && styles.dayPillActive]}
            onPress={() => setSelectedDay(i)}
          >
            <Text style={[styles.dayNum, selectedDay === i && styles.dayNumActive]}>
              {d.id}
            </Text>
            <Text style={[styles.dayLabel, selectedDay === i && styles.dayLabelActive]}>
              {d.date.split(' ').slice(0, 2).join(' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.timeline} showsVerticalScrollIndicator={false}>
        {/* Day header */}
        <View style={styles.dayHeader}>
          <Text style={styles.dayTitle}>{day.title}</Text>
          <Text style={styles.daySub}>{day.subtitle}</Text>
          {day.objective && <Text style={styles.dayObjective}>{day.objective}</Text>}
        </View>

        {/* Delay tracker for driving days */}
        {day.id === 3 && <DelayTracker plannedDepartureTime="08:30" dayId={3} />}
        {day.id === 4 && <DelayTracker plannedDepartureTime="08:00" dayId={4} />}
        {day.id === 5 && <DelayTracker plannedDepartureTime="09:00" dayId={5} />}

        {/* Stops */}
        {day.stops.map((stop) => {
          const colors = TYPE_COLORS[stop.type || 'activity'] || TYPE_COLORS.activity;
          const isDrive = stop.type === 'drive';

          // Thin driving bar
          if (isDrive) {
            return (
              <TouchableOpacity key={stop.id} style={styles.driveBar}
                onPress={() => openInMaps(stop.title)}>
                <View style={styles.driveLine} />
                <View style={styles.driveContent}>
                  <Text style={styles.driveIcon}>🚗</Text>
                  <Text style={styles.driveText}>{stop.title}</Text>
                  {stop.duration && <Text style={styles.driveTime}>{stop.duration}</Text>}
                </View>
                <View style={styles.driveLine} />
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity key={stop.id}
              style={[styles.stopCard, { borderLeftColor: colors.border, backgroundColor: colors.bg }]}
              onPress={() => openInMaps(stop.title)}
              activeOpacity={0.7}>
              {/* Time badge */}
              <View style={styles.timeRow}>
                <Text style={styles.stopTime}>{stop.time}</Text>
                {stop.duration && (
                  <Text style={styles.stopDuration}>{stop.duration}</Text>
                )}
              </View>
              {/* Content */}
              <Text style={styles.stopTitle}>{stop.emoji} {stop.title}</Text>
              <Text style={styles.stopDesc}>{stop.description}</Text>
              {/* Tips */}
              {stop.tips && stop.tips.length > 0 && (
                <View style={styles.tipsBox}>
                  {stop.tips.slice(0, 3).map((tip, i) => (
                    <Text key={i} style={styles.tipText}>• {tip}</Text>
                  ))}
                </View>
              )}
              {/* Checklist */}
              {stop.checklist && stop.checklist.length > 0 && (
                <View style={styles.tipsBox}>
                  {stop.checklist.map((item, i) => (
                    <Text key={i} style={styles.checkText}>☐ {item}</Text>
                  ))}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  dayPicker: { maxHeight: 72, paddingHorizontal: 12, paddingTop: 8 },
  dayPill: {
    width: 56, height: 56, marginRight: 10, borderRadius: 16,
    backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center',
  },
  dayPillActive: { backgroundColor: '#ff6b35' },
  dayNum: { fontSize: 20, fontWeight: '800', color: '#666' },
  dayNumActive: { color: '#fff' },
  dayLabel: { fontSize: 9, color: '#555', marginTop: 2 },
  dayLabelActive: { color: '#ffe0d0' },
  timeline: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  dayHeader: { marginBottom: 12 },
  dayTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  daySub: { fontSize: 13, color: '#aaa', marginTop: 3 },
  dayObjective: { fontSize: 12, color: '#ff6b35', marginTop: 6, fontStyle: 'italic' },
  // Drive bar (thin horizontal)
  driveBar: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 6, paddingHorizontal: 4,
  },
  driveLine: { flex: 1, height: 1, backgroundColor: '#3b82f644' },
  driveContent: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a2233', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 14, marginHorizontal: 8,
  },
  driveIcon: { fontSize: 12, marginRight: 6 },
  driveText: { fontSize: 11, color: '#7db4f5', fontWeight: '600' },
  driveTime: { fontSize: 10, color: '#5a8fcf', marginLeft: 8 },
  // Stop cards
  stopCard: {
    borderLeftWidth: 4, borderRadius: 12, padding: 14, marginBottom: 10,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  stopTime: { fontSize: 12, fontWeight: '700', color: '#ff6b35' },
  stopDuration: {
    fontSize: 10, color: '#888', marginLeft: 10,
    backgroundColor: '#2d2d44', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  stopTitle: { fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 4 },
  stopDesc: { fontSize: 12, color: '#ccc', lineHeight: 18 },
  tipsBox: { marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#ffffff11' },
  tipText: { fontSize: 11, color: '#aaa', lineHeight: 18 },
  checkText: { fontSize: 11, color: '#88ccff', lineHeight: 20 },
});
