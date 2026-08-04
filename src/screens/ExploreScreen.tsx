import React, { useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  FlatList, Linking, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { PLACES } from '../data/places';
import { Place, PlaceCategory } from '../data/types';
import { useFilter } from '../context/FilterContext';
import StarRating from '../components/StarRating';

const MAPS_KEY = 'AIzaSyCdPDZIxHKKNrxsss10BAY-KfHt5rSJ8Lw';

function staticMapUrl(lat: number, lng: number, zoom = 15) {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=600x300&scale=2&maptype=roadmap&style=element:geometry%7Ccolor:0x1a1a2e&style=element:labels.text.fill%7Ccolor:0xff6b35&style=element:labels.text.stroke%7Ccolor:0x0f0f1a&style=feature:road%7Celement:geometry%7Ccolor:0x2d2d44&style=feature:water%7Celement:geometry%7Ccolor:0x0a0a18&key=${MAPS_KEY}`;
}

const CATEGORIES: (PlaceCategory | 'All')[] = [
  'All', 'Restaurant', 'Coffee', 'Bakery', 'Pub',
  'Attraction', 'Viewpoint', 'Hidden Gem', 'Walk', 'Nightlife',
];

const PRIORITY_GRADIENT: Record<string, [string, string]> = {
  'Must Visit':         ['#ff6b35', '#ff4500'],
  'Highly Recommended': ['#3b82f6', '#1d4ed8'],
  'Worth It':           ['#22c55e', '#16a34a'],
  'If Time Allows':     ['#64748b', '#475569'],
};

const CITY_EMOJI: Record<string, string> = {
  Edinburgh: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  Highlands: '🏔️',
  Skye: '🌊',
  Inverness: '🏰',
  'Fort William': '⛰️',
  Pitlochry: '🌿',
};

function PlaceCard({ item, onPress, onMaps }: { item: Place; onPress: () => void; onMaps: () => void }) {
  const [imgError, setImgError] = useState(false);
  const gradColors = PRIORITY_GRADIENT[item.priority] || ['#444', '#222'];
  const hasMap = item.lat && item.lng && !imgError;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      {/* Map / fallback background */}
      {hasMap ? (
        <Image
          source={{ uri: staticMapUrl(item.lat, item.lng) }}
          style={styles.cardBg}
          onError={() => setImgError(true)}
        />
      ) : (
        <LinearGradient colors={['#1a1a2e', '#0f0f1a']} style={styles.cardBg} />
      )}

      {/* Dark gradient overlay */}
      <LinearGradient
        colors={['rgba(15,15,26,0)', 'rgba(15,15,26,0.6)', 'rgba(15,15,26,0.97)']}
        style={styles.overlay}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Priority badge (top-right) */}
      <View style={styles.badgeRow}>
        <LinearGradient colors={gradColors} style={styles.priorityBadge}>
          <Text style={styles.priorityText}>{item.priority}</Text>
        </LinearGradient>
        {item.city && (
          <View style={styles.cityBadge}>
            <Text style={styles.cityText}>{CITY_EMOJI[item.city] || '📍'} {item.city}</Text>
          </View>
        )}
      </View>

      {/* Bottom content */}
      <View style={styles.cardBody}>
        {/* Category chips */}
        <View style={styles.catRow}>
          {item.categories.slice(0, 3).map((c, i) => (
            <View key={i} style={styles.catChip}>
              <Text style={styles.catText}>{c}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.placeName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.placeDesc} numberOfLines={2}>{item.description}</Text>

        {/* Meta row */}
        <View style={styles.metaRow}>
          {item.rating !== undefined && (
            <StarRating rating={item.rating} size={12} />
          )}
          <View style={styles.pricePill}>
            <Text style={styles.priceText}>{item.priceLevel}</Text>
          </View>
          {item.mentionCount && item.mentionCount > 2 && (
            <View style={styles.mentionPill}>
              <Text style={styles.mentionText}>{item.mentionCount}× mentioned</Text>
            </View>
          )}
          <View style={{ flex: 1 }} />
          {/* Sources */}
          {item.sourceLabels.slice(0, 1).map((s, i) => (
            <View key={i} style={styles.sourceBadge}>
              <Text style={styles.sourceText}>{s}</Text>
            </View>
          ))}
        </View>

        {item.whyRecommended && (
          <Text style={styles.why} numberOfLines={1}>✦  {item.whyRecommended}</Text>
        )}

        {/* Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.mapsBtn} onPress={onMaps} activeOpacity={0.8}>
            <Text style={styles.mapsBtnText}>Navigate →</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.detailBtn} onPress={onPress} activeOpacity={0.8}>
            <Text style={styles.detailBtnText}>Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ExploreScreen() {
  const { activeCategory, setActiveCategory } = useFilter();
  const navigation = useNavigation<any>();

  const filtered = useMemo(() => {
    const order = ['Must Visit', 'Highly Recommended', 'Worth It', 'If Time Allows'];
    return (activeCategory === 'All' ? PLACES : PLACES.filter(p => p.categories.includes(activeCategory as PlaceCategory)))
      .sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority));
  }, [activeCategory]);

  const openMaps = (p: Place) => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + p.city + ' Scotland')}`);
  };

  return (
    <View style={styles.container}>
      {/* Filter bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterContent}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            onPress={() => setActiveCategory(cat)}
            activeOpacity={0.75}
            style={styles.filterWrap}
          >
            {activeCategory === cat ? (
              <LinearGradient colors={['#ff6b35', '#ff4500']} style={styles.filterPillActive}>
                <Text style={styles.filterTextActive}>{cat}</Text>
              </LinearGradient>
            ) : (
              <View style={styles.filterPill}>
                <Text style={styles.filterText}>{cat}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Count */}
      <Text style={styles.countText}>{filtered.length} place{filtered.length !== 1 ? 's' : ''}</Text>

      {/* Cards */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PlaceCard
            item={item}
            onPress={() => navigation.navigate('PlaceDetail', { placeId: item.id })}
            onMaps={() => openMaps(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  // Filter bar
  filterBar: { maxHeight: 56, borderBottomWidth: 1, borderBottomColor: '#1e1e38' },
  filterContent: { paddingHorizontal: 14, paddingVertical: 10, gap: 8, alignItems: 'center' },
  filterWrap: {},
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: '#1a1a2e', borderRadius: 20,
  },
  filterPillActive: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  filterText: { fontSize: 13, color: '#777', fontWeight: '500' },
  filterTextActive: { fontSize: 13, color: '#fff', fontWeight: '700' },

  countText: { fontSize: 12, color: '#555', paddingHorizontal: 16, paddingVertical: 8, letterSpacing: 0.5 },

  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 14 },

  // Card
  card: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#1a1a2e', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
  cardBg: { width: '100%', height: 160, position: 'absolute', top: 0, left: 0 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },

  // Badges (top)
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, paddingBottom: 0 },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  priorityText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
  cityBadge: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  cityText: { fontSize: 10, fontWeight: '600', color: '#ddd' },

  // Body (bottom, after ~140px space for the map)
  cardBody: { marginTop: 120, padding: 14, paddingTop: 0 },
  catRow: { flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' },
  catChip: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  catText: { fontSize: 10, color: '#ccc', fontWeight: '500' },
  placeName: { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.3, marginBottom: 5 },
  placeDesc: { fontSize: 13, color: '#bbb', lineHeight: 19, marginBottom: 8 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  pricePill: { backgroundColor: '#2d2d44', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  priceText: { fontSize: 11, color: '#f59e0b', fontWeight: '700' },
  mentionPill: { backgroundColor: '#1e2a1e', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  mentionText: { fontSize: 10, color: '#22c55e', fontWeight: '600' },
  sourceBadge: { backgroundColor: '#1a2030', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  sourceText: { fontSize: 10, color: '#6b92c4', fontWeight: '500' },

  why: { fontSize: 12, color: '#888', fontStyle: 'italic', marginBottom: 12, lineHeight: 16 },

  actionRow: { flexDirection: 'row', gap: 8 },
  mapsBtn: {
    flex: 1, backgroundColor: '#ff6b35', paddingVertical: 11,
    borderRadius: 12, alignItems: 'center',
  },
  mapsBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  detailBtn: {
    paddingVertical: 11, paddingHorizontal: 18,
    backgroundColor: '#2d2d44', borderRadius: 12, alignItems: 'center',
  },
  detailBtnText: { fontSize: 13, fontWeight: '600', color: '#ccc' },
});
