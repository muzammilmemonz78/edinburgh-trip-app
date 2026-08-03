import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PLACES } from '../data/places';
import { Place, PlaceCategory } from '../data/types';
import { useFilter } from '../context/FilterContext';

const CATEGORIES: (PlaceCategory | 'All')[] = [
  'All', 'Restaurant', 'Coffee', 'Bakery', 'Pub',
  'Attraction', 'Viewpoint', 'Hidden Gem', 'Walk', 'Nightlife',
];

const PRIORITY_COLORS: Record<string, string> = {
  'Must Visit': '#ff6b35',
  'Highly Recommended': '#3b82f6',
  'Worth It': '#22c55e',
  'If Time Allows': '#888',
};

export default function ExploreScreen() {
  const { activeCategory, setActiveCategory } = useFilter();
  const navigation = useNavigation<any>();

  const filteredPlaces = useMemo(() => {
    const filtered = activeCategory === 'All'
      ? PLACES
      : PLACES.filter(p => p.categories.includes(activeCategory));
    return filtered.sort((a, b) => {
      const order = ['Must Visit', 'Highly Recommended', 'Worth It', 'If Time Allows'];
      return order.indexOf(a.priority) - order.indexOf(b.priority);
    });
  }, [activeCategory]);

  const openMaps = (place: Place) => {
    const query = encodeURIComponent(`${place.name} ${place.city} Scotland`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const renderPlace = ({ item }: { item: Place }) => (
    <TouchableOpacity onPress={() => navigation.navigate('PlaceDetail', { placeId: item.id })}>
    <View style={styles.placeCard}>
      <View style={styles.placeHeader}>
        <Text style={styles.placeName}>{item.name}</Text>
        <View style={[styles.priorityBadge,
          { backgroundColor: PRIORITY_COLORS[item.priority] || '#888' }]}>
          <Text style={styles.priorityText}>{item.priority}</Text>
        </View>
      </View>
      <Text style={styles.placeCity}>{item.city} · {item.priceLevel}</Text>
      <Text style={styles.placeDesc}>{item.description}</Text>
      <Text style={styles.placeWhy}>{item.whyRecommended}</Text>
      <View style={styles.sourceRow}>
        {item.sourceLabels.map((s, i) => (
          <View key={i} style={styles.sourceChip}>
            <Text style={styles.sourceText}>{s}</Text>
          </View>
        ))}
        {item.mentionCount && item.mentionCount > 2 && (
          <Text style={styles.mentions}>{item.mentionCount} mentions</Text>
        )}
      </View>
      <TouchableOpacity style={styles.navBtn} onPress={() => openMaps(item)}>
        <Text style={styles.navBtnText}>Navigate</Text>
      </TouchableOpacity>
    </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={styles.filterBar} contentContainerStyle={{ paddingHorizontal: 12 }}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity key={cat}
            style={[styles.filterPill, activeCategory === cat && styles.filterPillActive]}
            onPress={() => setActiveCategory(cat)}>
            <Text style={[styles.filterText,
              activeCategory === cat && styles.filterTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.countText}>{filteredPlaces.length} places</Text>

      <FlatList
        data={filteredPlaces}
        renderItem={renderPlace}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  filterBar: { maxHeight: 50, paddingTop: 10 },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 8, marginRight: 8,
    borderRadius: 20, backgroundColor: '#1a1a2e',
  },
  filterPillActive: { backgroundColor: '#ff6b35' },
  filterText: { fontSize: 13, color: '#aaa' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  countText: { fontSize: 12, color: '#666', paddingHorizontal: 16, paddingVertical: 8 },
  placeCard: {
    backgroundColor: '#1a1a2e', borderRadius: 12,
    padding: 14, marginBottom: 10,
  },
  placeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  placeName: { fontSize: 16, fontWeight: '700', color: '#fff', flex: 1 },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  priorityText: { fontSize: 10, color: '#fff', fontWeight: '600' },
  placeCity: { fontSize: 12, color: '#888', marginTop: 3 },
  placeDesc: { fontSize: 13, color: '#ccc', marginTop: 6, lineHeight: 18 },
  placeWhy: { fontSize: 12, color: '#ff6b35', marginTop: 6, fontStyle: 'italic' },
  sourceRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, alignItems: 'center' },
  sourceChip: {
    backgroundColor: '#2d2d44', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 8, marginRight: 6, marginBottom: 4,
  },
  sourceText: { fontSize: 10, color: '#aaa' },
  mentions: { fontSize: 10, color: '#ff6b35', marginLeft: 4 },
  navBtn: {
    marginTop: 10, backgroundColor: '#2d2d44', paddingVertical: 8,
    borderRadius: 8, alignItems: 'center',
  },
  navBtnText: { color: '#ff6b35', fontSize: 13, fontWeight: '600' },
});
