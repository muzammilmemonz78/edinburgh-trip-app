// Google Places API (New) utility
// Fetches real photos, ratings, and details for places
const PLACES_API_KEY = 'AIzaSyAsCW2KXYAMu7kGe7HNIUXt0nGMFjuJ3PY';

export interface PlacesResult {
  name: string;
  rating: number;
  userRatingsTotal: number;
  photoUrl: string | null;
  address: string;
  openNow?: boolean;
  priceLevel?: number;
  googleMapsUrl: string;
}

// Get photo URL from a place photo reference
export function getPhotoUrl(photoReference: string, maxWidth: number = 400): string {
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${PLACES_API_KEY}`;
}

// Search for a place and get its details (photo, rating, address)
export async function searchPlace(query: string): Promise<PlacesResult | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(query)}&inputtype=textquery&fields=name,rating,user_ratings_total,photos,formatted_address,opening_hours,price_level,place_id&key=${PLACES_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.candidates && data.candidates.length > 0) {
      const place = data.candidates[0];
      const photoRef = place.photos?.[0]?.photo_reference || null;

      return {
        name: place.name,
        rating: place.rating || 0,
        userRatingsTotal: place.user_ratings_total || 0,
        photoUrl: photoRef ? getPhotoUrl(photoRef) : null,
        address: place.formatted_address || '',
        openNow: place.opening_hours?.open_now,
        priceLevel: place.price_level,
        googleMapsUrl: `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
      };
    }
    return null;
  } catch {
    return null;
  }
}

// Get nearby places of a type (for "coffee near me" etc)
export async function nearbySearch(
  lat: number, lng: number, type: string, radius: number = 500
): Promise<PlacesResult[]> {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${type}&key=${PLACES_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.results) {
      return data.results.slice(0, 10).map((place: any) => ({
        name: place.name,
        rating: place.rating || 0,
        userRatingsTotal: place.user_ratings_total || 0,
        photoUrl: place.photos?.[0]?.photo_reference
          ? getPhotoUrl(place.photos[0].photo_reference)
          : null,
        address: place.vicinity || '',
        openNow: place.opening_hours?.open_now,
        priceLevel: place.price_level,
        googleMapsUrl: `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
      }));
    }
    return [];
  } catch {
    return [];
  }
}
