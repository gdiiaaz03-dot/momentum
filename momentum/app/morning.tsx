import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { dismissToday } from '../src/alarm';
import { factForDate } from '../src/data/facts';
import { formatTarget } from '../src/data/workouts';
import { getFirstEvent, getWeather, type Weather } from '../src/glance';
import { lastNightSleepHours } from '../src/health';
import { planForToday, type TodayPlan } from '../src/plan';
import { dayKey, getSettings, getWorkouts, updateMorning, type Settings } from '../src/storage';
import { Body, Button, C, Card, H1, H2, Label, s } from '../src/ui';

const STEPS = ['Water', 'Fact', 'Today', 'Workout'] as const;

export default function Morning() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [st, setSt] = useState<Settings | null>(null);
  const [plan, setPlan] = useState<TodayPlan | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [event, setEvent] = useState<Awaited<ReturnType<typeof getFirstEvent>>>(null);
  const [sleep, setSleep] = useState<number | null>(null);
  const fact = factForDate(new Date());

  useEffect(() => {
    (async () => {
      const settings = await getSettings();
      setSt(settings);
      setPlan(planForToday(settings, await getWorkouts()));
      // If strict mode is off, opening the morning flow counts as getting up.
      if (!settings.strictMode) await dismissToday();
      getWeather().then(setWeather);
      getFirstEvent().then(setEvent);
      if (settings.healthSync) lastNightSleepHours().then(setSleep);
    })();
  }, []);

  const next = async () => {
    if (step === 0) await updateMorning(dayKey(), { hydrated: true });
    setStep(x => Math.min(x + 1, STEPS.length - 1));
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <View style={[s.row, { gap: 6 }]}>
        {STEPS.map((name, i) => (
          <View key={name} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= step ? C.sun : C.line }} />
        ))}
      </View>

      {step === 0 && (
        <Card style={{ paddingVertical: 40, alignItems: 'center' }}>
          <Text style={{ fontSize: 64 }}>💧</Text>
          <H1>Drink a glass of water</H1>
          <Body dim>Before anything else.</Body>
        </Card>
      )}

      {step === 1 && (
        <Card style={{ paddingVertical: 28 }}>
          <Label>Today's reason to move</Label>
          <Text style={{ color: C.text, fontSize: 24, lineHeight: 32, fontWeight: '700' }}>{fact.text}</Text>
          <Pressable onPress={() => Linking.openURL(fact.url)}>
            <Text style={{ color: C.sun, marginTop: 8 }}>Source: {fact.source} ↗</Text>
          </Pressable>
        </Card>
      )}

      {step === 2 && (
        <>
          <Card>
            <Label>Weather</Label>
            {weather ? (
              <>
                <H2>{weather.summary}, {weather.high}° / {weather.low}°</H2>
                <Body dim>{weather.rainChance}% chance of rain{weather.rainChance >= 50 ? ', so maybe an indoor walk tonight' : ''}</Body>
              </>
            ) : <Body dim>Unavailable</Body>}
          </Card>
          <Card>
            <Label>First up</Label>
            {event ? (
              <>
                <H2>{event.title}</H2>
                <Body dim>{event.allDay ? 'All day' : event.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Body>
              </>
            ) : <Body dim>Nothing on the calendar yet</Body>}
          </Card>
          {st?.healthSync && (
            <Card>
              <Label>Last night</Label>
              <H2>{sleep != null ? `${sleep} hours of sleep` : 'No sleep data'}</H2>
              {sleep != null && st && sleep < st.sleepGoalHours && <Body dim>Under your {st.sleepGoalHours} hour goal. Go steady today.</Body>}
            </Card>
          )}
        </>
      )}

      {step === 3 && plan && st && (
        <Card>
          <Label>{plan.kind === 'workout' ? 'Gym plan' : 'Today'}</Label>
          {plan.kind === 'workout' ? (
            <>
              <H2>{plan.workout.name}{st.travelMode ? ' (travel)' : ''} · {plan.workout.minutes} min</H2>
              {plan.note && <Body dim>{plan.note}</Body>}
              {(st.travelMode ? plan.workout.travel : plan.workout.exercises.map(e => `${e.name}  ${formatTarget(e)}`)).map(l => (
                <Body key={l}>• {l}</Body>
              ))}
              {!st.travelMode && plan.workout.finisher && <Body>• {plan.workout.finisher}</Body>}
            </>
          ) : plan.kind === 'rest' ? (
            <>
              <H2>Rest day</H2>
              <Body>• 10 min full-body stretch</Body>
              <Body>• Evening walk, 30 to 45 min</Body>
            </>
          ) : (
            <H2>Workout already done today ✅</H2>
          )}
        </Card>
      )}

      {step < 3 ? (
        <Button title={step === 0 ? 'Done' : 'Next'} onPress={next} />
      ) : plan?.kind === 'workout' ? (
        <>
          <Button title="Head to the gym" onPress={() => router.replace('/workout')} />
          <Button title="Later" kind="ghost" onPress={() => router.replace('/')} />
        </>
      ) : (
        <Button title="Start the day" onPress={() => router.replace(plan?.kind === 'rest' ? '/checkin' : '/')} />
      )}
    </ScrollView>
  );
}
