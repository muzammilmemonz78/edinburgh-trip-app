export type PlaceCategory =
  | 'Restaurant'
  | 'Coffee'
  | 'Bakery'
  | 'Pub'
  | 'Attraction'
  | 'Viewpoint'
  | 'Hidden Gem'
  | 'Walk'
  | 'Nightlife'
  | 'Shopping'
  | 'Accommodation'
  | 'Highland Stop'
  | 'Beach';

export type PriceLevel = '£' | '££' | '£££' | '££££' | 'Free';

export type Priority = 'Must Visit' | 'Highly Recommended' | 'Worth It' | 'If Time Allows';

export type City = 'Edinburgh' | 'Highlands' | 'Skye' | 'Inverness' | 'Pitlochry' | 'Fort William';

export interface Place {
  id: string;
  name: string;
  categories: PlaceCategory[];
  city: City;
  lat: number;
  lng: number;
  description: string;
  whyRecommended: string;
  sourceLabels: string[];
  dietaryTags?: string[];
  priceLevel: PriceLevel;
  priority: Priority;
  rating?: number;
  address?: string;
  openingHours?: string;
  bookingUrl?: string;
  mapsQuery?: string;
  tips?: string[];
  mentionCount?: number;
}

export interface ItineraryStop {
  id: string;
  time: string;
  leaveBy?: string;
  title: string;
  description: string;
  placeId?: string;
  type: 'transport' | 'food' | 'activity' | 'accommodation' | 'show' | 'landmark' | 'drive' | 'viewpoint' | 'checklist' | 'fuel';
  duration?: string;
  emoji: string;
  tips?: string[];
  checklist?: string[];
  weatherDependent?: boolean;
  delayLogic?: string;
}

export interface ItineraryDay {
  id: number;
  date: string;
  title: string;
  subtitle: string;
  objective?: string;
  stops: ItineraryStop[];
}
