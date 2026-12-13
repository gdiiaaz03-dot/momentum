import { WORKOUTS, type Exercise, type Workout } from './data/workouts';
import { dayKey, fromDayKey, type CheckIn, type SetEntry, type Settings, type WorkoutLog } from './storage';

/** Monday of the week containing d. */
export function weekStart(d: Date) {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}

export type TodayPlan =
  | { kind: 'workout'; workout: Workout; carriedOver: boolean; note?: string }
  | { kind: 'rest'; note?: string }
  | { kind: 'done'; workout: Workout | null };

/**
 * Missed day recovery: workouts are a weekly queue, not fixed to weekdays.
 * Whatever hasn't been done this week carries forward to the next training day.
 * If there are more workouts left than training days, the optional one drops.
 * If required work still won't fit, a rest day becomes a make-up day.
 */
export function planForToday(s: Settings, logs: WorkoutLog[], now = new Date()): TodayPlan {
  const today = dayKey(now);
  const start = weekStart(now);
  const thisWeek = logs.filter(l => l.workoutId !== 'rest' && fromDayKey(l.date) >= start);
  const doneToday = thisWeek.find(l => l.date === today);
  if (doneToday) return { kind: 'done', workout: WORKOUTS.find(w => w.id === doneToday.workoutId) ?? null };

  const doneIds = new Set(thisWeek.map(l => l.workoutId));
  let remaining = WORKOUTS.filter(w => !doneIds.has(w.id));

  // Training days left this week, including today.
  const daysLeft: number[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (;;) {
    if (s.trainingDays.includes(d.getDay())) daysLeft.push(d.getDay());
    if (d.getDay() === 0) break; // Sunday ends the week
    d.setDate(d.getDate() + 1);
  }

  if (remaining.length > daysLeft.length) remaining = remaining.filter(w => !w.optional);
  const required = remaining.filter(w => !w.optional);
  if (remaining.length === 0) return { kind: 'rest', note: 'Week complete. Enjoy the walk tonight.' };

  // What today would have been if nothing was missed.
  const mondayFirst = (x: number) => (x + 6) % 7;
  const ordered = [...s.trainingDays].sort((a, b) => mondayFirst(a) - mondayFirst(b));
  const expected = WORKOUTS[ordered.indexOf(now.getDay())];
  const carriedOver = !!expected && remaining[0]?.id !== expected.id;

  if (s.trainingDays.includes(now.getDay())) {
    return {
      kind: 'workout',
      workout: remaining[0],
      carriedOver,
      note: carriedOver ? 'Moved from a missed day. The week adjusted, no catching up needed.' : undefined,
    };
  }
  if (required.length > daysLeft.length) {
    return { kind: 'workout', workout: required[0], carriedOver: true, note: 'Make-up day so this week still fits.' };
  }
  return { kind: 'rest' };
}

/** Consecutive days (ending today or yesterday) where you either trained or checked in on a rest day. */
export function streak(logs: WorkoutLog[], checkins: CheckIn[], s: Settings, now = new Date()) {
  const active = new Set([...logs.map(l => l.date), ...checkins.map(c => c.date)]);
  let count = 0;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!active.has(dayKey(d))) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    const key = dayKey(d);
    if (active.has(key)) count++;
    else if (s.trainingDays.includes(d.getDay())) break; // only a missed training day breaks it
    d.setDate(d.getDate() - 1);
  }
  return count;
}

/** Last logged sets for an exercise, and whether it's time to add weight. */
export function progression(e: Exercise, logs: WorkoutLog[]) {
  for (let i = logs.length - 1; i >= 0; i--) {
    const found = logs[i].exercises.find(x => x.name === e.name);
    if (!found || found.sets.length === 0) continue;
    const sets: SetEntry[] = found.sets;
    const allTop = sets.length >= e.sets && sets.every(st => Number(st.reps) >= e.repMax);
    const weights = sets.map(st => Number(st.weight)).filter(n => n > 0);
    const lastWeight = weights.length ? Math.max(...weights) : null;
    return {
      lastWeight,
      lastSets: sets,
      suggestion: allTop && e.step > 0 && lastWeight ? `Hit every set last time. Try ${lastWeight + e.step} lb.` : null,
    };
  }
  return { lastWeight: null, lastSets: [], suggestion: null };
}

export function weeklyRecap(logs: WorkoutLog[], checkins: CheckIn[], now = new Date()) {
  const start = weekStart(now);
  const wk = logs.filter(l => l.workoutId !== 'rest' && fromDayKey(l.date) >= start);
  const cs = checkins.filter(c => fromDayKey(c.date) >= start);
  const avg = cs.length ? cs.reduce((n, c) => n + c.rating, 0) / cs.length : null;
  const minutes = wk.reduce((n, l) => n + Math.round((l.endedAt - l.startedAt) / 60000), 0);
  return {
    workouts: wk.length,
    minutes,
    avgRating: avg,
    lookingForward: cs.map(c => ({ date: c.date, text: c.lookingForward })).filter(x => x.text.trim()),
  };
}
