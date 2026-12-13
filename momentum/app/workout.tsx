import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { formatTarget, type Workout } from '../src/data/workouts';
import { saveStrengthWorkout } from '../src/health';
import { planForToday, progression } from '../src/plan';
import { addWorkout, dayKey, getSettings, getWorkouts, type SetEntry, type Settings, type WorkoutLog } from '../src/storage';
import { Body, Button, C, Card, H2, Label, s } from '../src/ui';

export default function WorkoutScreen() {
  const router = useRouter();
  const started = useRef(Date.now());
  const [st, setSt] = useState<Settings | null>(null);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [history, setHistory] = useState<WorkoutLog[]>([]);
  const [sets, setSets] = useState<Record<string, SetEntry[]>>({});

  useEffect(() => {
    (async () => {
      const settings = await getSettings();
      const logs = await getWorkouts();
      const plan = planForToday(settings, logs);
      setSt(settings);
      setHistory(logs);
      if (plan.kind === 'workout') {
        setWorkout(plan.workout);
        const init: Record<string, SetEntry[]> = {};
        for (const e of plan.workout.exercises) {
          const last = progression(e, logs).lastWeight;
          init[e.name] = Array.from({ length: e.sets }, () => ({ weight: last ? String(last) : '', reps: '' }));
        }
        setSets(init);
      }
    })();
  }, []);

  const update = (name: string, i: number, field: keyof SetEntry, v: string) =>
    setSets(prev => ({ ...prev, [name]: prev[name].map((x, j) => (j === i ? { ...x, [field]: v.replace(/[^0-9.]/g, '') } : x)) }));

  const finish = async () => {
    if (!workout || !st) return;
    const end = Date.now();
    await addWorkout({
      date: dayKey(),
      workoutId: workout.id,
      travel: st.travelMode,
      startedAt: started.current,
      endedAt: end,
      exercises: Object.entries(sets).map(([name, entries]) => ({ name, sets: entries.filter(e => e.reps) })),
    });
    if (st.healthSync) await saveStrengthWorkout(new Date(started.current), new Date(end));
    router.replace('/checkin');
  };

  if (!workout || !st) {
    return (
      <View style={[s.screen, s.pad]}>
        <Body dim>No workout scheduled right now.</Body>
      </View>
    );
  }

  if (st.travelMode) {
    return (
      <ScrollView style={s.screen} contentContainerStyle={s.pad}>
        <Card>
          <Label>Travel version</Label>
          <H2>{workout.name}</H2>
          {workout.travel.map(l => <Body key={l}>• {l}</Body>)}
        </Card>
        <Button title="Workout done" onPress={finish} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <H2>{workout.name}</H2>
      {workout.exercises.map(e => {
        const prog = progression(e, history);
        const timed = e.unit !== 'reps';
        return (
          <Card key={e.name}>
            <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>{e.name}</Text>
            <Body dim>{formatTarget(e)}{prog.lastWeight ? `  ·  last: ${prog.lastWeight} lb` : ''}</Body>
            {prog.suggestion && <Text style={{ color: C.good, fontWeight: '600' }}>⬆ {prog.suggestion}</Text>}
            {sets[e.name]?.map((set, i) => (
              <View key={i} style={s.row}>
                <Text style={{ color: C.sub, width: 46 }}>Set {i + 1}</Text>
                {e.step > 0 && (
                  <TextInput
                    style={[s.input, { flex: 1 }]} keyboardType="decimal-pad" placeholder="lb" placeholderTextColor={C.sub}
                    value={set.weight} onChangeText={v => update(e.name, i, 'weight', v)}
                  />
                )}
                <TextInput
                  style={[s.input, { flex: 1 }]} keyboardType="number-pad" placeholder={timed ? e.unit : 'reps'} placeholderTextColor={C.sub}
                  value={set.reps} onChangeText={v => update(e.name, i, 'reps', v)}
                />
              </View>
            ))}
          </Card>
        );
      })}
      {workout.finisher && (
        <Card>
          <Label>Finisher</Label>
          <Body>{workout.finisher}</Body>
        </Card>
      )}
      <Button title="Workout done" onPress={finish} />
    </ScrollView>
  );
}
