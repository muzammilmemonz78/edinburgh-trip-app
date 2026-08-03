import AsyncStorage from '@react-native-async-storage/async-storage';
import { Booking } from '../data/bookings';

const BOOKINGS_KEY = '@edinburgh_bookings';
const VISITED_KEY = '@edinburgh_visited';
const NOTES_KEY = '@edinburgh_notes';

// Bookings persistence
export async function loadBookings(): Promise<Booking[]> {
  try {
    const data = await AsyncStorage.getItem(BOOKINGS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveBookings(bookings: Booking[]): Promise<void> {
  try {
    await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch (e) {
    console.warn('Failed to save bookings', e);
  }
}

// Visited places tracking
export async function loadVisited(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(VISITED_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveVisited(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(VISITED_KEY, JSON.stringify(ids));
  } catch (e) {
    console.warn('Failed to save visited', e);
  }
}

// Place notes
export async function loadNotes(): Promise<Record<string, string>> {
  try {
    const data = await AsyncStorage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export async function saveNotes(notes: Record<string, string>): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (e) {
    console.warn('Failed to save notes', e);
  }
}
