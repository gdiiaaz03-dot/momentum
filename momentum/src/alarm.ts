import { AlarmNative } from '../modules/momentum-alarm';
import { dayKey, getChains, getSettings, hasWakeMethod, saveChains, updateMorning, type AlarmChain, type Settings } from './storage';

const DAYS_AHEAD = 3;

/** Next `count` wake times from now, based on settings. */
export function upcomingWakeTimes(s: Settings, from = new Date(), count = DAYS_AHEAD): Date[] {
  const out: Date[] = [];
  for (let i = 0; i < 14 && out.length < count; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, s.wakeHour, s.wakeMinute);
    if (d > from && s.wakeDays.includes(d.getDay())) out.push(d);
  }
  return out;
}

/**
 * Rebuilds every alarm: the main (gentle) alarm for each of the next few wake days,
 * plus, in strict mode, a chain of backup alarms that keep ringing until the wake
 * code is scanned. Call whenever settings change and whenever the app opens.
 */
export async function syncAlarms() {
  const s = await getSettings();
  const old = await getChains();
  const today = dayKey();
  const now = Date.now();

  // Keep today's chain if it's in progress so we don't reset it mid-morning.
  const keep = old.filter(c => c.date === today && !c.dismissed && c.lastAt > now);
  const keepIds = new Set(keep.flatMap(c => c.ids));

  for (const c of old) for (const id of c.ids) if (!keepIds.has(id)) AlarmNative.cancel(id);

  const chains: AlarmChain[] = [...keep];
  if (!AlarmNative.available()) {
    await saveChains(chains);
    return { scheduled: 0, supported: false };
  }

  for (const wake of upcomingWakeTimes(s)) {
    const date = dayKey(wake);
    if (chains.some(c => c.date === date)) continue;
    const ids: string[] = [];
    const main = await AlarmNative.scheduleAt(wake, 'Time to rise', s.gentleWake);
    if (main) ids.push(main);
    let lastAt = wake.getTime();
    if (s.strictMode && hasWakeMethod(s)) {
      for (let i = 1; i <= s.backupCount; i++) {
        const at = new Date(wake.getTime() + i * s.backupEveryMin * 60000);
        const id = await AlarmNative.scheduleAt(at, 'Scan your wake code to stop', false);
        if (id) ids.push(id);
        lastAt = at.getTime();
      }
    }
    chains.push({ date, mainAt: wake.getTime(), lastAt, ids, dismissed: false });
  }
  await saveChains(chains);
  return { scheduled: chains.reduce((n, c) => n + c.ids.length, 0), supported: true };
}

/** The chain that should currently be holding you at the wake screen, if any. */
export async function activeChain(): Promise<AlarmChain | null> {
  const s = await getSettings();
  if (!s.strictMode || !hasWakeMethod(s)) return null;
  const now = Date.now();
  const chains = await getChains();
  return chains.find(c => !c.dismissed && now >= c.mainAt - 60000 && now <= c.lastAt + 10 * 60000) ?? null;
}

/** Called after a successful wake-code scan (or a normal stop when strict mode is off). */
export async function dismissToday() {
  const chains = await getChains();
  const today = dayKey();
  for (const c of chains) {
    if (c.date === today && !c.dismissed) {
      c.ids.forEach(id => AlarmNative.cancel(id));
      c.dismissed = true;
    }
  }
  await saveChains(chains);
  await updateMorning(today, { dismissedAt: Date.now() });
}
