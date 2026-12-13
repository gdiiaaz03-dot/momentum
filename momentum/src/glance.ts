import * as Calendar from 'expo-calendar';
import * as Location from 'expo-location';

export type Weather = { high: number; low: number; rainChance: number; summary: string };

const CODES: Record<number, string> = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Foggy', 48: 'Foggy',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 95: 'Thunderstorms',
};

/** Today's forecast from Open-Meteo (free, no API key). */
export async function getWeather(): Promise<Weather | null> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return null;
    const pos = await Location.getLastKnownPositionAsync() ?? await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
    if (!pos) return null;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}` +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&temperature_unit=fahrenheit&timezone=auto&forecast_days=1';
    const res = await fetch(url);
    const j = await res.json();
    return {
      high: Math.round(j.daily.temperature_2m_max[0]),
      low: Math.round(j.daily.temperature_2m_min[0]),
      rainChance: j.daily.precipitation_probability_max[0] ?? 0,
      summary: CODES[j.daily.weather_code[0]] ?? 'Mixed',
    };
  } catch {
    return null;
  }
}

/** First calendar event that hasn't ended yet today. */
export async function getFirstEvent(): Promise<{ title: string; start: Date; allDay: boolean } | null> {
  try {
    const { granted } = await Calendar.requestCalendarPermissionsAsync();
    if (!granted) return null;
    const cals = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59);
    const events = await Calendar.getEventsAsync(cals.map(c => c.id), now, end);
    const timed = events
      .filter(e => !e.allDay)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    const e = timed[0] ?? events[0];
    return e ? { title: e.title, start: new Date(e.startDate), allDay: !!e.allDay } : null;
  } catch {
    return null;
  }
}
