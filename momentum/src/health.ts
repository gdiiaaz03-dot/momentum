import { Platform } from 'react-native';

// Loaded lazily so the app still runs if HealthKit isn't available
// (for example, when the signing account can't use the HealthKit capability).
type HK = typeof import('@kingstinct/react-native-healthkit');
let hk: HK | null | undefined;
function load(): HK | null {
  if (hk !== undefined) return hk;
  try {
    hk = Platform.OS === 'ios' ? (require('@kingstinct/react-native-healthkit') as HK) : null;
  } catch {
    hk = null;
  }
  return hk;
}

export async function connectHealth(): Promise<boolean> {
  const lib = load();
  if (!lib || !lib.isHealthDataAvailable()) return false;
  try {
    return await lib.requestAuthorization({
      toShare: ['HKWorkoutTypeIdentifier'],
      toRead: ['HKCategoryTypeIdentifierSleepAnalysis'],
    });
  } catch {
    return false;
  }
}

export async function saveStrengthWorkout(start: Date, end: Date) {
  const lib = load();
  if (!lib) return;
  try {
    await lib.saveWorkoutSample(lib.WorkoutActivityType.traditionalStrengthTraining, [], start, end);
  } catch {
    // Health sync is best effort; the workout is still logged in the app.
  }
}

/** Hours asleep since 6 PM yesterday, or null if unavailable. */
export async function lastNightSleepHours(): Promise<number | null> {
  const lib = load();
  if (!lib) return null;
  try {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 18);
    const samples = await lib.queryCategorySamples('HKCategoryTypeIdentifierSleepAnalysis', {
      limit: 0,
      filter: { date: { startDate: from, endDate: now } },
    });
    // 1 = asleep (unspecified), 3 = core, 4 = deep, 5 = REM. 0 = in bed, 2 = awake.
    const ms = samples
      .filter(s => [1, 3, 4, 5].includes(Number(s.value)))
      .reduce((n, s) => n + (new Date(s.endDate).getTime() - new Date(s.startDate).getTime()), 0);
    return ms > 0 ? Math.round((ms / 3600000) * 10) / 10 : null;
  } catch {
    return null;
  }
}
