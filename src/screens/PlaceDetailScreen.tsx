import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, TextInput, Share, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PLACES } from '../data/places';
import { loadVisited, saveVisited, loadNotes, saveNotes } from '../utils/storage';
import StarRating from '../components/StarRating';

const MAPS_KEY = 'AIzaSyCdPDZIxHKKNrxsss10BAY-KfHt5rSJ8Lw';

function staticMapUrl(lat: number, lng: number) {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=800x400&scale=2&maptype=roadmap&style=element:geometry%7Ccolor:0x1a1a2e&style=feature:road%7Celement:geometry%7Ccolor:0x2d2d44&style=feature:water%7Celement:geometry%7Ccolor:0x0a0a18&style=element:labels.text.fill%7Ccolor:0xff6b35&markers=color:0xff6b35%7C${lat},${lng}&key=${MAPS_KEY}`;
}

const PRIORITY_GRADIENT: Record<string, [string, string]> = {
  'Must Visit':         ['#FF7A45', '#FF5722'],
  'Highly Recommended': ['#4a7de8', '#2563d4'],
  'Worth It':           ['#2db350', '#1a9440'],
  'If Time Allows':     ['#48484A', '#3a3a3c'],
};

export default function PlaceDetailScreen({ route }: any) {
  const { placeId } = route.params;
  const place = PLACES.find(p => p.id === placeId);

  const [visited, setVisited] = useState(false);
  const [note, setNote] = useState('');
  const [allVisited, setAllVisited] = useState<string[]>([]);
  const [allNotes, setAllNotes] = useState<Record<string, string>>({});
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    loadVisited().then(ids => { setAllVisited(ids); setVisited(ids.includes(placeId)); });
    loadNotes().then(n => { setAllNotes(n); setNote(n[placeId] || ''); });
  }, [placeId]);

  const toggleVisited = async () => {
    const next = visited ? allVisited.filter(id => id !== placeId) : [...allVisited, placeId];
    setAllVisited(next);
    setVisited(!visited);
    await saveVisited(next);
  };

  const saveNote = async () => {
    const updated = { ...allNotes, [placeId]: note };
    setAllNotes(updated);
    await saveNotes(updated);
  };

  const navigate = () => {
    if (!place) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + ' ' + place.city + ' Scotland')}`);
  };

  const sharePlace = async () => {
    if (!place) return;
    const q = encodeURIComponent(place.name + ' ' + place.city + ' Scotland');
    await Share.share({ message: `${place.name} in ${place.city}\n${place.description}\nhttps://www.google.com/maps/search/?api=1&query=${q}` }).catch(() => {});
  };

  if (!place) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Place not found</Text>
      </View>
    );
  }

  const gradColors = PRIORITY_GRADIENT[place.priority] || ['#48484A', '#3a3a3c'];
  const hasMap = place.lat && place.lng && !mapError;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── Hero map ── */}
      <View style={styles.heroMap}>
        {hasMap ? (
          <Image
            source={{ uri: staticMapUrl(place.lat, place.lng) }}
            style={styles.heroImg}
            onError={() => setMapError(true)}
          />
        ) : (
          <LinearGradient colors={['#0c0c1e', '#050510']} style={styles.heroImg} />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(5,5,16,0.45)', '#050510']}
          style={styles.heroOverlay}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />

        {/* Priority badge */}
        <View style={styles.heroBadgeRow}>
          <LinearGradient colors={gradColors} style={styles.priorityBadge}>
            <Text style={styles.priorityText}>{place.priority}</Text>
          </LinearGradient>
          {place.rating !== undefined && (
            <View style={styles.ratingBadge}>
              <StarRating rating={place.rating} size={12} />
            </View>
          )}
        </View>
      </View>

      {/* ── Name & Meta ── */}
      <View style={styles.nameSection}>
        <Text style={styles.placeName}>{place.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.cityText}>{place.city}</Text>
          <View style={styles.pricePill}>
            <Text style={styles.priceText}>{place.priceLevel}</Text>
          </View>
          {place.mentionCount && place.mentionCount > 2 && (
            <View style={styles.mentionPill}>
              <Text style={styles.mentionText}>{place.mentionCount}× mentioned</Text>
            </View>
          )}
        </View>
        {/* Categories */}
        <View style={styles.catRow}>
          {place.categories.map((c, i) => (
            <View key={i} style={styles.catChip}>
              <Text style={styles.catText}>{c}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Action bar ── */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.navBtn} onPress={navigate} activeOpacity={0.8}>
          <LinearGradient colors={['#FF7A45', '#FF5722']} style={styles.navBtnGrad}>
            <Text style={styles.navBtnText}>🧭  Navigate</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={sharePlace} activeOpacity={0.8}>
          <Text style={styles.iconBtnText}>📤</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconBtn, visited && styles.visitedBtn]}
          onPress={toggleVisited}
          activeOpacity={0.8}
        >
          <Text style={styles.iconBtnText}>{visited ? '✅' : '☐'}</Text>
        </TouchableOpacity>
      </View>

      {/* ── About ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>ABOUT</Text>
        <Text style={styles.body}>{place.description}</Text>
      </View>

      {/* ── Why Visit ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>WHY VISIT</Text>
        <Text style={styles.why}>✦  {place.whyRecommended}</Text>
      </View>

      {/* ── Tips ── */}
      {place.tips && place.tips.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>TIPS</Text>
          {place.tips.map((t, i) => (
            <Text key={i} style={styles.tipRow}>›  {t}</Text>
          ))}
        </View>
      )}

      {/* ── Dietary ── */}
      {place.dietaryTags && place.dietaryTags.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>DIETARY</Text>
          <View style={styles.chipRow}>
            {place.dietaryTags.map((t, i) => (
              <View key={i} style={styles.dietChip}>
                <Text style={styles.dietText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ── Sources ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>SOURCES</Text>
        <View style={styles.chipRow}>
          {place.sourceLabels.map((s, i) => (
            <View key={i} style={styles.sourceChip}>
              <Text style={styles.sourceText}>{s}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Book Online ── */}
      {place.bookingUrl && (
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => Linking.openURL(place.bookingUrl!)}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#4a7de8', '#2563d4']} style={styles.bookBtnGrad}>
            <Text style={styles.bookBtnText}>Book Online →</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* ── Notes ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>MY NOTES</Text>
        <TextInput
          style={styles.noteInput}
          placeholder="Add your notes…"
          placeholderTextColor="#3a3a3c"
          value={note}
          onChangeText={setNote}
          onBlur={saveNote}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={{ height: 48 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  errorText: { color: '#FF6B35', fontSize: 15, textAlign: 'center', marginTop: 60 },

  // Hero
  heroMap: { height: 220, position: 'relative' },
  heroImg: { width: '100%', height: 220 },
  heroOverlay: { position: 'absolute', inset: 0 } as any,
  heroBadgeRow: { position: 'absolute', top: 14, left: 20, right: 20, flexDirection: 'row', gap: 8 },
  priorityBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 24 },
  priorityText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
  ratingBadge: { backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 24 },

  // Name
  nameSection: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  placeName: { fontSize: 27, fontWeight: '800', color: '#F2F2F7', letterSpacing: -1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  cityText: { fontSize: 13, color: '#8E8E93' },
  pricePill: { backgroundColor: 'rgba(255,159,10,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  priceText: { fontSize: 11, fontWeight: '700', color: '#FF9F0A' },
  mentionPill: { backgroundColor: 'rgba(52,199,89,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  mentionText: { fontSize: 10, color: '#34C759', fontWeight: '600' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  catChip: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  catText: { fontSize: 11, color: '#8E8E93' },

  // Actions
  actionBar: { flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: 18 },
  navBtn: { flex: 1, borderRadius: 14, overflow: 'hidden' },
  navBtnGrad: { paddingVertical: 14, alignItems: 'center', borderRadius: 14 },
  navBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  iconBtn: {
    width: 50, height: 50, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  visitedBtn: { backgroundColor: 'rgba(52,199,89,0.1)', borderColor: 'rgba(52,199,89,0.2)' },
  iconBtnText: { fontSize: 20 },

  // Cards
  card: {
    marginHorizontal: 20, marginTop: 14, backgroundColor: 'rgba(12,12,30,0.85)',
    borderRadius: 20, padding: 18,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  cardLabel: { fontSize: 11, fontWeight: '600', color: '#48484A', letterSpacing: 2.5, marginBottom: 12, textTransform: 'uppercase' },
  body: { fontSize: 14, color: '#8E8E93', lineHeight: 22 },
  why: { fontSize: 14, color: '#8E8E93', lineHeight: 22, fontStyle: 'italic' },
  tipRow: { fontSize: 13, color: '#8E8E93', lineHeight: 22, marginBottom: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  dietChip: { backgroundColor: 'rgba(52,199,89,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  dietText: { fontSize: 11, color: '#34C759', fontWeight: '600' },
  sourceChip: { backgroundColor: 'rgba(91,141,239,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  sourceText: { fontSize: 11, color: '#5B8DEF' },

  // Book btn
  bookBtn: { marginHorizontal: 20, marginTop: 14, borderRadius: 14, overflow: 'hidden' },
  bookBtnGrad: { paddingVertical: 14, alignItems: 'center', borderRadius: 14 },
  bookBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  // Notes
  noteInput: {
    backgroundColor: 'rgba(5,5,16,0.8)', borderRadius: 14, padding: 14,
    color: '#F2F2F7', fontSize: 14, minHeight: 80, textAlignVertical: 'top',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
});
