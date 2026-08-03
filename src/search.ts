import { Place } from '../data/types';
import { PLACES } from '../data/places';
import { BOOKINGS, Booking } from '../data/bookings';

export interface SearchResult {
  type: 'place' | 'booking';
  id: string;
  title: string;
  subtitle: string;
  category?: string;
  data: Place | Booking;
}

export function globalSearch(query: string): SearchResult[] {
  if (!query || query.length < 2) return [];

  const q = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  // Search places
  PLACES.forEach(place => {
    const searchable = [
      place.name,
      place.description,
      place.city,
      ...place.categories,
      ...(place.dietaryTags || []),
      ...(place.tips || []),
    ].join(' ').toLowerCase();

    if (searchable.includes(q)) {
      results.push({
        type: 'place',
        id: place.id,
        title: place.name,
        subtitle: `${place.categories[0]} · ${place.city} · ${place.priceLevel}`,
        category: place.categories[0],
        data: place,
      });
    }
  });

  // Search bookings
  BOOKINGS.forEach(booking => {
    const searchable = [
      booking.title,
      booking.provider || '',
      booking.address || '',
      booking.notes || '',
      booking.date,
    ].join(' ').toLowerCase();

    if (searchable.includes(q)) {
      results.push({
        type: 'booking',
        id: booking.id,
        title: booking.title,
        subtitle: `${booking.type} · ${booking.date}`,
        data: booking,
      });
    }
  });

  // Sort: prioritize places with higher mention counts
  results.sort((a, b) => {
    if (a.type === 'place' && b.type === 'place') {
      const pa = a.data as Place;
      const pb = b.data as Place;
      return (pb.mentionCount || 0) - (pa.mentionCount || 0);
    }
    return 0;
  });

  return results.slice(0, 20);
}
