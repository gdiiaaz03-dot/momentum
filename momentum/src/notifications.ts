import * as Notifications from 'expo-notifications';
import type { Settings } from './storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const prevDay = (d: number) => (d + 6) % 7;

/** Bedtime wind-down and gym bag reminders for the nights before wake and training days. */
export async function syncReminders(s: Settings) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;

  if (s.bedtimeReminder) {
    // Minutes after midnight for the wind-down nudge the night before.
    const wakeMin = s.wakeHour * 60 + s.wakeMinute;
    let nudge = wakeMin - Math.round(s.sleepGoalHours * 60) - s.windDownMin;
    while (nudge < 0) nudge += 24 * 60;
    const crossesMidnight = nudge > wakeMin; // nudge lands on the previous calendar day
    for (const day of s.wakeDays) {
      const weekday = (crossesMidnight ? prevDay(day) : day) + 1; // expo: 1 = Sunday
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time to wind down',
          body: `Lights out in ${s.windDownMin} min to get ${s.sleepGoalHours} hours before your alarm.`,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday, hour: Math.floor(nudge / 60), minute: nudge % 60 },
      });
    }
  }

  if (s.gymBagReminder) {
    for (const day of s.trainingDays) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Pack your gym bag', body: 'Clothes, shoes, water bottle, headphones. Future you says thanks.' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: prevDay(day) + 1, hour: s.gymBagHour, minute: 0 },
      });
    }
  }
}
