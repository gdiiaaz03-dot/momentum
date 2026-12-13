import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { weeklyRecap } from '../src/plan';
import { fromDayKey, getCheckIns, getSettings, getWorkouts } from '../src/storage';
import { Body, C, Card, Label, s } from '../src/ui';

export default function Recap() {
  const [r, setR] = useState<ReturnType<typeof weeklyRecap> | null>(null);
  const [goal, setGoal] = useState(0);

  useEffect(() => {
    (async () => {
      const [logs, cks, st] = await Promise.all([getWorkouts(), getCheckIns(), getSettings()]);
      setR(weeklyRecap(logs, cks));
      setGoal(st.trainingDays.length);
    })();
  }, []);

  if (!r) return <View style={s.screen} />;
  const Stat = ({ label, value }: { label: string; value: string }) => (
    <Card style={{ flex: 1 }}>
      <Label>{label}</Label>
      <Text style={{ color: C.text, fontSize: 28, fontWeight: '800' }}>{value}</Text>
    </Card>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <View style={[s.row, { gap: 12 }]}>
        <Stat label="Workouts" value={`${r.workouts} / ${goal}`} />
        <Stat label="Avg rating" value={r.avgRating ? `${r.avgRating.toFixed(1)} / 5` : 'n/a'} />
      </View>
      <Stat label="Minutes trained" value={String(r.minutes)} />
      <Card>
        <Label>You looked forward to</Label>
        {r.lookingForward.length === 0 && <Body dim>Your check-in answers will show up here.</Body>}
        {r.lookingForward.map(x => (
          <Body key={x.date}>
            <Text style={{ color: C.sub }}>{fromDayKey(x.date).toLocaleDateString([], { weekday: 'short' })}  </Text>
            {x.text}
          </Body>
        ))}
      </Card>
    </ScrollView>
  );
}
