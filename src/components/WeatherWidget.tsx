import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

// OpenWeatherMap free tier: 1000 calls/day, no credit card needed
// Sign up at https://openweathermap.org/api and get a free key
// Replace this with your key:
const API_KEY = '066af16c359fb7950f3abdc5d5a9c8aa';

interface WeatherData {
  temp: number;
  feelsLike: number;
  description: string;
  icon: string;
  windSpeed: number;
  humidity: number;
  city: string;
}

const WEATHER_EMOJIS: Record<string, string> = {
  '01d': '☀️', '01n': '🌙',
  '02d': '⛅', '02n': '☁️',
  '03d': '☁️', '03n': '☁️',
  '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️',
  '10d': '🌦️', '10n': '🌧️',
  '11d': '⛈️', '11n': '⛈️',
  '13d': '🌨️', '13n': '🌨️',
  '50d': '🌫️', '50n': '🌫️',
};

// Coordinates for each trip location
const LOCATIONS = {
  Edinburgh: { lat: 55.9533, lon: -3.1883 },
  Highlands: { lat: 56.8198, lon: -5.1052 },
  Skye: { lat: 57.5069, lon: -6.1830 },
  Inverness: { lat: 57.4778, lon: -4.2247 },
};

interface Props {
  location?: keyof typeof LOCATIONS;
}

export default function WeatherWidget({ location = 'Edinburgh' }: Props) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeather();
  }, [location]);

  const fetchWeather = async () => {
    if (API_KEY === 'YOUR_OPENWEATHERMAP_KEY') {
      // Fallback: show static weather if no key configured
      setWeather({
        temp: 16,
        feelsLike: 14,
        description: 'Typical Scottish summer',
        icon: '02d',
        windSpeed: 15,
        humidity: 72,
        city: location,
      });
      setLoading(false);
      return;
    }

    try {
      const coords = LOCATIONS[location];
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.cod === 200) {
        setWeather({
          temp: Math.round(data.main.temp),
          feelsLike: Math.round(data.main.feels_like),
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
          humidity: data.main.humidity,
          city: data.name,
        });
      } else {
        setError('Weather unavailable');
      }
    } catch {
      setError('No internet connection');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color="#ff6b35" size="small" />
      </View>
    );
  }

  if (error || !weather) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>☁️ {error || 'Weather unavailable'}</Text>
        <Text style={styles.fallback}>Edinburgh Aug: expect 13-19C, pack waterproofs.</Text>
      </View>
    );
  }

  const emoji = WEATHER_EMOJIS[weather.icon] || '🌤️';

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.tempBlock}>
          <Text style={styles.temp}>{weather.temp}°C</Text>
          <Text style={styles.feels}>Feels {weather.feelsLike}°C</Text>
        </View>
        <View style={styles.detailBlock}>
          <Text style={styles.desc}>{weather.description}</Text>
          <Text style={styles.detail}>💨 {weather.windSpeed}km/h · 💧 {weather.humidity}%</Text>
        </View>
      </View>
      <Text style={styles.location}>{weather.city}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14,
    marginHorizontal: 16, marginBottom: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 36, marginRight: 12 },
  tempBlock: { marginRight: 16 },
  temp: { fontSize: 24, fontWeight: '800', color: '#fff' },
  feels: { fontSize: 11, color: '#888' },
  detailBlock: { flex: 1 },
  desc: { fontSize: 13, color: '#ddd', textTransform: 'capitalize' },
  detail: { fontSize: 11, color: '#888', marginTop: 3 },
  location: { fontSize: 10, color: '#666', marginTop: 6 },
  errorText: { fontSize: 14, color: '#ff6b35' },
  fallback: { fontSize: 12, color: '#888', marginTop: 4 },
});
