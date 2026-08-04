import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  rating: number;
  size?: number;
  showNumber?: boolean;
}

export default function StarRating({ rating, size = 12, showNumber = true }: Props) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <View style={styles.row}>
      {Array(full).fill(0).map((_, i) => (
        <Text key={`f${i}`} style={[styles.star, { fontSize: size, color: '#f59e0b' }]}>★</Text>
      ))}
      {half && <Text style={[styles.star, { fontSize: size, color: '#f59e0b' }]}>½</Text>}
      {Array(empty).fill(0).map((_, i) => (
        <Text key={`e${i}`} style={[styles.star, { fontSize: size, color: '#444' }]}>★</Text>
      ))}
      {showNumber && (
        <Text style={[styles.num, { fontSize: size }]}>{rating.toFixed(1)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  star: { lineHeight: 16 },
  num: { color: '#aaa', marginLeft: 4, fontWeight: '600' },
});
