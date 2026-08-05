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
  'Must Visit':         ['#FF7A45', '#FF5722'],
  'Highly Recommended': ['#4a7de8', '#2563d4'],
  'Worth It':           ['#2db350', '#1a9440'],
  'If Time Allows':     ['#48484A', '#3a3a3c'],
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
  const gradColors = PRIORITY_GRADIENT[item.priority] || ['#48484A', '#3a3a3c'];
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
        <LinearGradient colors={['#0c0c1e', '#050510']} style={styles.cardBg} />
      )}

      {/* Dark gradient overlay */}
      <LinearGradient
        colors={['rgba(5,5,16,0)', 'rgba(5,5,16,0.55)', 'rgba(5,5,16,0.97)']}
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
              <LinearGradient colors={['#FF7A45', '#FF5722']} style={styles.filterPillActive}>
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
  container: { flex: 1, backgroundColor: '#050510' },

  // Filter bar
  filterBar: { maxHeight: 58, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8, alignItems: 'center' },
  filterWrap: {},
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: 'rgba(12,12,30,0.85)', borderRadius: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
  },
  filterPillActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 24 },
  filterText: { fontSize: 13, color: '#48484A', fontWeight: '500' },
  filterTextActive: { fontSize: 13, color: '#fff', fontWeight: '700' },

  countText: { fontSize: 11, color: '#48484A', paddingHorizontal: 20, paddingVertical: 10, letterSpacing: 0.5 },

  listContent: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },

  // Card
  card: {
    borderRadius: 20, overflow: 'hidden', backgroundColor: '#0c0c1e',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 3,
  },
  cardBg: { width: '100%', height: 160, position: 'absolute', top: 0, left: 0 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },

  // Badges (top)
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, paddingBottom: 0 },
  priorityBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 24 },
  priorityText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
  cityBadge: { backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 24 },
  cityText: { fontSize: 10, fontWeight: '600', color: '#F2F2F7' },

  // Body (bottom, after ~140px space for the map)
  cardBody: { marginTop: 120, padding: 18, paddingTop: 0 },
  catRow: { flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' },
  catChip: { backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  catText: { fontSize: 10, color: '#8E8E93', fontWeight: '500', letterSpacing: 2 },
  placeName: { fontSize: 19, fontWeight: '800', color: '#F2F2F7', letterSpacing: -0.5, marginBottom: 4 },
  placeDesc: { fontSize: 13, color: '#8E8E93', lineHeight: 20, marginBottom: 8 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  pricePill: { backgroundColor: 'rgba(255,159,10,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  priceText: { fontSize: 11, color: '#FF9F0A', fontWeight: '700' },
  mentionPill: { backgroundColor: 'rgba(52,199,89,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  mentionText: { fontSize: 10, color: '#34C759', fontWeight: '600' },
  sourceBadge: { backgroundColor: 'rgba(91,141,239,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  sourceText: { fontSize: 10, color: '#5B8DEF', fontWeight: '500' },

  why: { fontSize: 12, color: '#48484A', fontStyle: 'italic', marginBottom: 14, lineHeight: 17 },

  actionRow: { flexDirection: 'row', gap: 8 },
  mapsBtn: {
    flex: 1, backgroundColor: '#FF6B35', paddingVertical: 12,
    borderRadius: 14, alignItems: 'center',
  },
  mapsBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  detailBtn: {
    paddingVertical: 12, paddingHorizontal: 18,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  detailBtnText: { fontSize: 13, fontWeight: '600', color: '#8E8E93' },
});
