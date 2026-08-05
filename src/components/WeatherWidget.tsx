import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const API_KEY = '066af16c359fb7950f3abdc5d5a9c8aa';

interface CurrentWeather {
  temp: number;
  feelsLike: number;
  description: string;
  icon: string;
  windSpeed: number;
  humidity: number;
  city: string;
}

interface ForecastSlot {
  dt: number;
  temp: number;
  description: string;
  icon: string;
  pop: number; // probability of precipitation 0-1
  rainMm: number;
}

interface RainAlert {
  message: string;
  severity: 'clear' | 'light' | 'moderate' | 'heavy';
  emoji: string;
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

const LOCATIONS = {
  Edinburgh: { lat: 55.9533, lon: -3.1883 },
  Highlands: { lat: 56.8198, lon: -5.1052 },
  Skye: { lat: 57.5069, lon: -6.1830 },
  Inverness: { lat: 57.4778, lon: -4.2247 },
};

interface Props {
  location?: keyof typeof LOCATIONS;
}

function formatTime(dt: number): string {
  const d = new Date(dt * 1000);
  const h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return `${hr} ${ampm}`;
}

function minutesUntil(dt: number): number {
  return Math.round((dt * 1000 - Date.now()) / 60000);
}

function generateRainAlerts(forecast: ForecastSlot[]): RainAlert[] {
  const alerts: RainAlert[] = [];
  const now = Date.now() / 1000;

  // Look at next 12 hours of forecast
  const upcoming = forecast.filter(s => s.dt > now && s.dt < now + 43200);
  if (upcoming.length === 0) return [{ message: 'No forecast data', severity: 'clear', emoji: '🤷' }];

  const isRaining = (s: ForecastSlot) => s.pop > 0.4 || s.rainMm > 0.2;

  // Current state: is it raining now or about to?
  const firstSlot = upcoming[0];
  const currentlyRaining = isRaining(firstSlot);

  if (currentlyRaining) {
    // Find when it stops
    const clearSlot = upcoming.find(s => !isRaining(s));
    if (clearSlot) {
      const mins = minutesUntil(clearSlot.dt);
      if (mins <= 60) {
        alerts.push({
          message: `Rain clears in ~${mins} min`,
          severity: 'moderate',
          emoji: '🌧️',
        });
      } else {
        alerts.push({
          message: `Rain until ~${formatTime(clearSlot.dt)}`,
          severity: 'moderate',
          emoji: '🌧️',
        });
      }
    } else {
      alerts.push({
        message: 'Rain for the next several hours',
        severity: 'heavy',
        emoji: '☔',
      });
    }
  } else {
    // Find when rain starts
    const rainSlot = upcoming.find(s => isRaining(s));
    if (rainSlot) {
      const mins = minutesUntil(rainSlot.dt);
      if (mins <= 90) {
        alerts.push({
          message: `Rain in ~${mins} min`,
          severity: 'light',
          emoji: '🌦️',
        });
      } else {
        alerts.push({
          message: `Showers from ${formatTime(rainSlot.dt)}`,
          severity: 'light',
          emoji: '🌦️',
        });
      }

      // When does it clear after that?
      const afterRain = upcoming.filter(s => s.dt > rainSlot.dt);
      const clearAfter = afterRain.find(s => !isRaining(s));
      if (clearAfter) {
        alerts.push({
          message: `Clears by ${formatTime(clearAfter.dt)}`,
          severity: 'clear',
          emoji: '☀️',
        });
      }
    } else {
      alerts.push({
        message: 'Clear skies ahead',
        severity: 'clear',
        emoji: '☀️',
      });
    }
  }

  // Add evening outlook if it's before 4 PM
  const nowHour = new Date().getHours();
  if (nowHour < 16) {
    const eveningSlots = upcoming.filter(s => {
      const h = new Date(s.dt * 1000).getHours();
      return h >= 17 && h <= 21;
    });
    const eveningRain = eveningSlots.filter(s => isRaining(s));
    if (eveningRain.length > 0 && eveningSlots.length > 0) {
      const ratio = eveningRain.length / eveningSlots.length;
      if (ratio > 0.5) {
        alerts.push({
          message: 'Evening looks wet, plan indoor activities',
          severity: 'moderate',
          emoji: '🌧️',
        });
      } else {
        alerts.push({
          message: 'Some evening showers possible',
          severity: 'light',
          emoji: '🌦️',
        });
      }
    } else if (eveningSlots.length > 0) {
      alerts.push({
        message: 'Evening looks clear, good for outdoor plans',
        severity: 'clear',
        emoji: '✨',
      });
    }
  }

  return alerts;
}

export default function WeatherWidget({ location = 'Edinburgh' }: Props) {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastSlot[]>([]);
  const [alerts, setAlerts] = useState<RainAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetchAll();
  }, [location]);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    const coords = LOCATIONS[location];

    try {
      // Fetch current + forecast in parallel
      const [currentRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`),
      ]);

      const currentData = await currentRes.json();
      const forecastData = await forecastRes.json();

      if (currentData.cod === 200) {
        setWeather({
          temp: Math.round(currentData.main.temp),
          feelsLike: Math.round(currentData.main.feels_like),
          description: currentData.weather[0].description,
          icon: currentData.weather[0].icon,
          windSpeed: Math.round(currentData.wind.speed * 3.6),
          humidity: currentData.main.humidity,
          city: currentData.name,
        });
      }

      if (forecastData.cod === '200' && forecastData.list) {
        const slots: ForecastSlot[] = forecastData.list.map((item: any) => ({
          dt: item.dt,
          temp: Math.round(item.main.temp),
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          pop: item.pop || 0,
          rainMm: item.rain?.['3h'] || 0,
        }));
        setForecast(slots);
        setAlerts(generateRainAlerts(slots));
      }
    } catch {
      setError('No connection');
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
      <TouchableOpacity style={styles.container} onPress={fetchAll} activeOpacity={0.8}>
        <Text style={styles.errorText}>☁️ {error || 'Weather unavailable'}</Text>
        <Text style={styles.fallback}>Tap to retry. Edinburgh Aug: expect 13-19C, pack waterproofs.</Text>
      </TouchableOpacity>
    );
  }

  const emoji = WEATHER_EMOJIS[weather.icon] || '🌤️';
  const topAlert = alerts[0];
  const severityColor = topAlert?.severity === 'heavy' ? '#ef4444'
    : topAlert?.severity === 'moderate' ? '#f59e0b'
    : topAlert?.severity === 'light' ? '#3b82f6'
    : '#22c55e';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.85}
    >
      {/* Current conditions row */}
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

      {/* Rain alerts */}
      {alerts.length > 0 && (
        <View style={styles.alertSection}>
          <View style={[styles.alertBar, { backgroundColor: severityColor }]} />
          {(expanded ? alerts : alerts.slice(0, 2)).map((alert, i) => (
            <View key={i} style={styles.alertRow}>
              <Text style={styles.alertEmoji}>{alert.emoji}</Text>
              <Text style={[styles.alertText, { color: i === 0 ? severityColor : '#aaa' }]}>
                {alert.message}
              </Text>
            </View>
          ))}
          {!expanded && alerts.length > 2 && (
            <Text style={styles.moreText}>+{alerts.length - 2} more. Tap to expand.</Text>
          )}
        </View>
      )}

      {/* Expanded: hourly preview */}
      {expanded && forecast.length > 0 && (
        <View style={styles.hourlySection}>
          <Text style={styles.hourlyLabel}>NEXT HOURS</Text>
          <View style={styles.hourlyRow}>
            {forecast.slice(0, 6).map((slot, i) => (
              <View key={i} style={styles.hourlySlot}>
                <Text style={styles.hourlyTime}>{formatTime(slot.dt)}</Text>
                <Text style={styles.hourlyEmoji}>{WEATHER_EMOJIS[slot.icon] || '🌤️'}</Text>
                <Text style={styles.hourlyTemp}>{slot.temp}°</Text>
                {slot.pop > 0.2 && (
                  <Text style={styles.hourlyRain}>{Math.round(slot.pop * 100)}%💧</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.location}>{weather.city} · Tap for {expanded ? 'less' : 'more'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e', borderRadius: 14, padding: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 36, marginRight: 12 },
  tempBlock: { marginRight: 16 },
  temp: { fontSize: 24, fontWeight: '800', color: '#fff' },
  feels: { fontSize: 11, color: '#888' },
  detailBlock: { flex: 1 },
  desc: { fontSize: 13, color: '#ddd', textTransform: 'capitalize' },
  detail: { fontSize: 11, color: '#888', marginTop: 3 },
  location: { fontSize: 10, color: '#555', marginTop: 10, textAlign: 'right' },
  errorText: { fontSize: 14, color: '#ff6b35' },
  fallback: { fontSize: 12, color: '#888', marginTop: 4 },

  // Alert section
  alertSection: { marginTop: 12, paddingLeft: 8, borderLeftWidth: 0, position: 'relative' },
  alertBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderRadius: 2 },
  alertRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10, marginBottom: 4 },
  alertEmoji: { fontSize: 16, marginRight: 8 },
  alertText: { fontSize: 13, fontWeight: '600' },
  moreText: { fontSize: 11, color: '#666', paddingLeft: 10, marginTop: 2 },

  // Hourly section
  hourlySection: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#2d2d44', paddingTop: 12 },
  hourlyLabel: { fontSize: 10, fontWeight: '700', color: '#666', letterSpacing: 1.5, marginBottom: 8 },
  hourlyRow: { flexDirection: 'row', justifyContent: 'space-between' },
  hourlySlot: { alignItems: 'center', flex: 1 },
  hourlyTime: { fontSize: 10, color: '#888', fontWeight: '600' },
  hourlyEmoji: { fontSize: 18, marginVertical: 4 },
  hourlyTemp: { fontSize: 12, color: '#fff', fontWeight: '700' },
  hourlyRain: { fontSize: 9, color: '#3b82f6', marginTop: 2 },
});
