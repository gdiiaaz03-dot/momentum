import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { upcomingWakeTimes } from '../src/alarm';
import { formatTarget } from '../src/data/workouts';
import { planForToday, streak, type TodayPlan } from '../src/plan';
import { getCheckIns, getSettings, getWorkouts, hasWakeMethod, type Settings } from '../src/storage';
import { Body, Button, C, Card, H2, Label, s } from '../src/ui';

export default function Home() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [plan, setPlan] = useState<TodayPlan | null>(null);
  const [days, setDays] = useState(0);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [st, logs, cks] = await Promise.all([getSettings(), getWorkouts(), getCheckIns()]);
        setSettings(st);
        setPlan(planForToday(st, logs));
        setDays(streak(logs, cks, st));
      })();
    }, []),
  );

  if (!settings || !plan) return <View style={s.screen} />;
  const next = upcomingWakeTimes(settings, new Date(), 1)[0];
  const tomorrowWorkout = settings.trainingDays.includes((new Date().getDay() + 1) % 7);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} contentInsetAdjustmentBehavior="automatic">
      <View style={[s.row, { gap: 12 }]}>
        <Card style={{ flex: 1 }}>
          <Label>Streak</Label>
          <Text style={{ color: C.text, fontSize: 34, fontWeight: '800' }}>{days} 🔥</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>Next alarm</Label>
          <Text style={{ color: C.text, fontSize: 22, fontWeight: '700' }}>
            {next ? next.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Off'}
          </Text>
          <Body dim>{next ? next.toLocaleDateString([], { weekday: 'short' }) : ''}</Body>
        </Card>
      </View>

      {settings.strictMode && !hasWakeMethod(settings) && (
        <Card style={{ borderWidth: 1, borderColor: C.ember }}>
          <Label>Strict mode needs a wake code</Label>
          <Body>Set up an NFC tag or QR code that lives outside your bedroom. The alarm keeps ringing until you scan it.</Body>
          <Button title="Set it up in Settings" onPress={() => router.push('/settings')} />
        </Card>
      )}

      <Card>
        <Label>Today</Label>
        {plan.kind === 'workout' && (
          <>
            <H2>{settings.travelMode ? `${plan.workout.name} (travel)` : plan.workout.name}</H2>
            {plan.note && <Body dim>{plan.note}</Body>}
            {(settings.travelMode ? plan.workout.travel : plan.workout.exercises.map(e => `${e.name}  ${formatTarget(e)}`)).map(line => (
              <Body key={line}>• {line}</Body>
            ))}
            <Body dim>About {plan.workout.minutes} min</Body>
          </>
        )}
        {plan.kind === 'rest' && (
          <>
            <H2>Rest day</H2>
            <Body>• 10 min full-body stretch</Body>
            <Body>• Evening walk, 30 to 45 min</Body>
            {plan.note && <Body dim>{plan.note}</Body>}
          </>
        )}
        {plan.kind === 'done' && (
          <>
            <H2>Done: {plan.workout?.name ?? 'Workout'} ✅</H2>
            <Body dim>Evening walk still on the list.</Body>
          </>
        )}
      </Card>

      <Card>
        <Label>Tomorrow</Label>
        <Body>{tomorrowWorkout ? 'Training day. Pack your bag tonight.' : 'Rest day. Walk and stretch.'}</Body>
      </Card>

      <Button title="Start my morning" onPress={() => router.push('/morning')} />
      {plan.kind === 'done' && <Button title="Check in" kind="ghost" onPress={() => router.push('/checkin')} />}
      <Button title="This week" kind="ghost" onPress={() => router.push('/recap')} />
      <Button title="Settings" kind="ghost" onPress={() => router.push('/settings')} />
    </ScrollView>
  );
}
