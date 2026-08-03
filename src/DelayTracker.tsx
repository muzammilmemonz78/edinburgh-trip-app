import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface DelayTrackerProps {
  plannedDepartureTime: string; // "08:30" format
  dayId: number;
}

function parseTime(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1]) * 60 + parseInt(match[2]);
}

function formatDelay(mins: number): string {
  if (mins <= 0) return 'On time';
  if (mins < 60) return `${mins} min behind`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m behind` : `${h}h behind`;
}

function getSkipAdvice(delayMins: number, dayId: number): string[] {
  if (delayMins <= 0) return ['All stops go. Enjoy the drive.'];

  if (dayId === 3) {
    if (delayMins <= 30) return ['Shorten Fort William lunch to 30 min', 'Keep all major stops'];
    if (delayMins <= 60) return ['Skip Tyndrum comfort stop', 'Shorten Glen Nevis to 20 min', 'Keep Glencoe + Three Sisters + Fort Augustus'];
    return ['Skip Tyndrum + Glen Nevis', 'Urquhart Castle becomes viewpoint only (20 min)', 'Drive direct to Inverness after Fort Augustus'];
  }

  if (dayId === 4) {
    if (delayMins <= 30) return ['Shorten Portree morning to 20 min', 'Keep Storr, Kilt Rock, Quiraing'];
    if (delayMins <= 60) return ['Skip Lealt Falls', 'Shorten Quiraing to 20 min', 'Keep Storr + Kilt Rock'];
    if (delayMins <= 90) return ['Remove Quiraing entirely', 'Skip Sligachan', 'Keep Portree + Storr + Kilt Rock only'];
    return ['Portree + Storr only', 'Skip everything north of Storr', 'Start return by 16:00 latest'];
  }

  if (dayId === 5) {
    if (delayMins <= 30) return ['Shorten House of Bruar to 15 min', 'Keep Pitlochry'];
    if (delayMins <= 60) return ['Skip Bruar entirely', 'Reduce Pitlochry to coffee-only (20 min)'];
    return ['Drive direct to Glasgow Airport', 'No sightseeing stops', 'Prioritise flight'];
  }

  return ['Check the delay logic for this day'];
}

export default function DelayTracker({ plannedDepartureTime, dayId }: DelayTrackerProps) {
  const [delayMins, setDelayMins] = useState(0);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    if (!isTracking) return;
    const interval = setInterval(() => {
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const plannedMins = parseTime(plannedDepartureTime);
      const delay = Math.max(0, currentMins - plannedMins);
      setDelayMins(delay);
    }, 30000); // Update every 30 seconds
    // Run immediately
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const plannedMins = parseTime(plannedDepartureTime);
    setDelayMins(Math.max(0, currentMins - plannedMins));
    return () => clearInterval(interval);
  }, [isTracking, plannedDepartureTime]);

  const advice = getSkipAdvice(delayMins, dayId);
  const isLate = delayMins > 0;

  return (
    <View style={[styles.container, isLate && styles.containerLate]}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isTracking ? (isLate ? '⏰' : '✅') : '⏱️'} Keep On Time
        </Text>
        <TouchableOpacity
          style={[styles.btn, isTracking && styles.btnActive]}
          onPress={() => setIsTracking(!isTracking)}>
          <Text style={styles.btnText}>{isTracking ? 'Stop' : 'Start'}</Text>
        </TouchableOpacity>
      </View>

      {isTracking && (
        <>
          <Text style={[styles.delay, isLate && styles.delayLate]}>
            {formatDelay(delayMins)}
          </Text>
          <View style={styles.adviceBox}>
            {advice.map((a, i) => (
              <Text key={i} style={styles.adviceText}>• {a}</Text>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a2e1a', borderRadius: 12, padding: 14,
    marginHorizontal: 16, marginBottom: 12, borderWidth: 1, borderColor: '#22c55e44',
  },
  containerLate: { backgroundColor: '#2e1a1a', borderColor: '#ff444444' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '700', color: '#fff' },
  btn: {
    backgroundColor: '#22c55e', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
  },
  btnActive: { backgroundColor: '#ef4444' },
  btnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  delay: { fontSize: 20, fontWeight: '800', color: '#22c55e', marginTop: 8 },
  delayLate: { color: '#ff6b35' },
  adviceBox: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#2d2d44' },
  adviceText: { fontSize: 12, color: '#ddd', lineHeight: 20 },
});
