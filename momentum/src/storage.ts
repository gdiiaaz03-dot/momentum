import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Workout } from './data/workouts';

export type Settings = {
  wakeHour: number;
  wakeMinute: number;
  /** 0 = Sunday ... 6 = Saturday */
  wakeDays: number[];
  trainingDays: number[];
  gentleWake: boolean;
  strictMode: boolean;
  /** The QR/barcode value paired as the wake code. */
  wakeCode: string | null;
  /** Secret passed in by the Shortcuts NFC automation: momentum://wake?code=... */
  nfcToken: string | null;
  backupEveryMin: number;
  backupCount: number;
  sleepGoalHours: number;
  windDownMin: number;
  bedtimeReminder: boolean;
  gymBagReminder: boolean;
  gymBagHour: number;
  playlistUrl: string;
  travelMode: boolean;
  healthSync: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  wakeHour: 6,
  wakeMinute: 0,
  wakeDays: [1, 2, 3, 4, 5, 6],
  trainingDays: [1, 2, 4, 6],
  gentleWake: true,
  strictMode: true,
  wakeCode: null,
  nfcToken: null,
  backupEveryMin: 4,
  backupCount: 8,
  sleepGoalHours: 7.5,
  windDownMin: 30,
  bedtimeReminder: true,
  gymBagReminder: true,
  gymBagHour: 20,
  playlistUrl: '',
  travelMode: false,
  healthSync: false,
};

export type AlarmChain = { date: string; mainAt: number; lastAt: number; ids: string[]; dismissed: boolean };

export type SetEntry = { weight: string; reps: string };
export type WorkoutLog = {
  date: string;
  workoutId: Workout['id'] | 'rest';
  travel: boolean;
  startedAt: number;
  endedAt: number;
  exercises: { name: string; sets: SetEntry[] }[];
};

export type CheckIn = { date: string; rating: number; note: string; lookingForward: string };

export type MorningLog = { date: string; dismissedAt?: number; hydrated?: boolean };

const KEYS = {
  settings: 'momentum.settings',
  chains: 'momentum.chains',
  workouts: 'momentum.workouts',
  checkins: 'momentum.checkins',
  mornings: 'momentum.mornings',
} as const;

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

export const getSettings = async () => ({ ...DEFAULT_SETTINGS, ...(await read<Partial<Settings>>(KEYS.settings, {})) });
export const saveSettings = (s: Settings) => write(KEYS.settings, s);

export const getChains = () => read<AlarmChain[]>(KEYS.chains, []);
export const saveChains = (c: AlarmChain[]) => write(KEYS.chains, c);

export const getWorkouts = () => read<WorkoutLog[]>(KEYS.workouts, []);
export async function addWorkout(w: WorkoutLog) {
  const all = await getWorkouts();
  await write(KEYS.workouts, [...all, w]);
}

export const getCheckIns = () => read<CheckIn[]>(KEYS.checkins, []);
export async function addCheckIn(c: CheckIn) {
  const all = (await getCheckIns()).filter(x => x.date !== c.date);
  await write(KEYS.checkins, [...all, c]);
}

export const getMornings = () => read<MorningLog[]>(KEYS.mornings, []);
export async function updateMorning(date: string, patch: Partial<MorningLog>) {
  const all = await getMornings();
  const existing = all.find(m => m.date === date) ?? { date };
  await write(KEYS.mornings, [...all.filter(m => m.date !== date), { ...existing, ...patch }]);
}

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fromDayKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const hasWakeMethod = (s: Settings) => !!(s.wakeCode || s.nfcToken);

export function makeToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let t = '';
  for (let i = 0; i < 16; i++) t += chars[Math.floor(Math.random() * chars.length)];
  return t;
}
