import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, TextInput, Share,
} from 'react-native';
import { PLACES } from '../data/places';
import { Place } from '../data/types';
import { loadVisited, saveVisited, loadNotes, saveNotes } from '../utils/storage';

const PRIORITY_COLORS: Record<string, string> = {
  'Must Visit': '#ff6b35',
  'Highly Recommended': '#3b82f6',
  'Worth It': '#22c55e',
  'If Time Allows': '#888',
};

export default function PlaceDetailScreen({ route }: any) {
  const { placeId } = route.params;
  const place = PLACES.find(p => p.id === placeId);

  const [visited, setVisited] = useState(false);
  const [note, setNote] = useState('');
  const [allVisited, setAllVisited] = useState<string[]>([]);
  const [allNotes, setAllNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    loadVisited().then(ids => {
      setAllVisited(ids);
      setVisited(ids.includes(placeId));
    });
    loadNotes().then(notes => {
      setAllNotes(notes);
      setNote(notes[placeId] || '');
    });
  }, [placeId]);

  const toggleVisited = async () => {
    const newVisited = visited
      ? allVisited.filter(id => id !== placeId)
      : [...allVisited, placeId];
    setAllVisited(newVisited);
    setVisited(!visited);
    await saveVisited(newVisited);
  };

  const saveNote = async () => {
    const updated = { ...allNotes, [placeId]: note };
    setAllNotes(updated);
    await saveNotes(updated);
  };

  const navigate = () => {
    if (place) {
      // Use name-based search so Google Maps shows the actual business page
      const query = encodeURIComponent(`${place.name} ${place.city} Scotland`);
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    }
  };

  const sharePlace = async () => {
    if (!place) return;
    const query = encodeURIComponent(`${place.name} ${place.city} Scotland`);
    try {
      await Share.share({
        message: `Check out ${place.name} in ${place.city}!\n${place.description}\nhttps://www.google.com/maps/search/?api=1&query=${query}`,
      });
    } catch {}
  };

  if (!place) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Place not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.name}>{place.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.city}>{place.city}</Text>
          <Text style={styles.price}>{place.priceLevel}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS[place.priority] }]}>
            <Text style={styles.priorityText}>{place.priority}</Text>
          </View>
        </View>
        {place.categories.length > 0 && (
          <View style={styles.catRow}>
            {place.categories.map((cat, i) => (
              <View key={i} style={styles.catChip}>
                <Text style={styles.catText}>{cat}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.body}>{place.description}</Text>
      </View>

      {/* Why recommended */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Why Visit</Text>
        <Text style={styles.whyText}>{place.whyRecommended}</Text>
      </View>

      {/* Sources */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sources</Text>
        <View style={styles.sourceRow}>
          {place.sourceLabels.map((s, i) => (
            <View key={i} style={styles.sourceChip}>
              <Text style={styles.sourceText}>{s}</Text>
            </View>
          ))}
          {place.mentionCount && place.mentionCount > 2 && (
            <Text style={styles.mentions}>{place.mentionCount} mentions across sources</Text>
          )}
        </View>
      </View>

      {/* Dietary tags */}
      {place.dietaryTags && place.dietaryTags.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dietary</Text>
          <View style={styles.sourceRow}>
            {place.dietaryTags.map((tag, i) => (
              <View key={i} style={[styles.sourceChip, { backgroundColor: '#22c55e33' }]}>
                <Text style={[styles.sourceText, { color: '#22c55e' }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Tips */}
      {place.tips && place.tips.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tips</Text>
          {place.tips.map((tip, i) => (
            <Text key={i} style={styles.tipText}>• {tip}</Text>
          ))}
        </View>
      )}

      {/* Booking link */}
      {place.bookingUrl && (
        <TouchableOpacity style={styles.linkBtn}
          onPress={() => Linking.openURL(place.bookingUrl!)}>
          <Text style={styles.linkBtnText}>Book Online</Text>
        </TouchableOpacity>
      )}

      {/* Action buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={navigate}>
          <Text style={styles.actionEmoji}>🧭</Text>
          <Text style={styles.actionLabel}>Navigate</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={sharePlace}>
          <Text style={styles.actionEmoji}>📤</Text>
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, visited && styles.actionBtnVisited]}
          onPress={toggleVisited}>
          <Text style={styles.actionEmoji}>{visited ? '✅' : '⬜'}</Text>
          <Text style={styles.actionLabel}>{visited ? 'Visited' : 'Mark Visited'}</Text>
        </TouchableOpacity>
      </View>

      {/* Personal notes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Notes</Text>
        <TextInput
          style={styles.noteInput}
          placeholder="Add your notes about this place..."
          placeholderTextColor="#666"
          value={note}
          onChangeText={setNote}
          onBlur={saveNote}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  errorText: { color: '#ff6b35', fontSize: 16, textAlign: 'center', marginTop: 40 },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#2d2d44' },
  name: { fontSize: 24, fontWeight: '800', color: '#fff' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
  city: { fontSize: 14, color: '#aaa' },
  price: { fontSize: 14, color: '#ff6b35', fontWeight: '600' },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  priorityText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 6 },
  catChip: { backgroundColor: '#2d2d44', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  catText: { fontSize: 11, color: '#ccc' },
  section: { paddingHorizontal: 20, paddingTop: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#ff6b35', marginBottom: 6 },
  body: { fontSize: 14, color: '#ddd', lineHeight: 21 },
  whyText: { fontSize: 14, color: '#ccc', lineHeight: 21, fontStyle: 'italic' },
  sourceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  sourceChip: {
    backgroundColor: '#2d2d44', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  sourceText: { fontSize: 11, color: '#aaa' },
  mentions: { fontSize: 11, color: '#ff6b35' },
  tipText: { fontSize: 13, color: '#bbb', lineHeight: 20, marginBottom: 4 },
  linkBtn: {
    marginHorizontal: 20, marginTop: 16, backgroundColor: '#3b82f6',
    paddingVertical: 12, borderRadius: 10, alignItems: 'center',
  },
  linkBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  actionsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: 20, marginTop: 20, paddingVertical: 12,
    backgroundColor: '#1a1a2e', borderRadius: 12,
  },
  actionBtn: { alignItems: 'center', paddingHorizontal: 12 },
  actionBtnVisited: { opacity: 0.7 },
  actionEmoji: { fontSize: 24 },
  actionLabel: { fontSize: 11, color: '#aaa', marginTop: 4 },
  noteInput: {
    backgroundColor: '#1a1a2e', borderRadius: 10, padding: 12,
    color: '#fff', fontSize: 14, minHeight: 80, textAlignVertical: 'top',
    borderWidth: 1, borderColor: '#2d2d44',
  },
});
