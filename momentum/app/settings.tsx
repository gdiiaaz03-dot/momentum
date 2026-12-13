import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Switch, Text, TextInput, View } from 'react-native';
import { AlarmNative } from '../modules/momentum-alarm';
import { syncAlarms } from '../src/alarm';
import { connectHealth } from '../src/health';
import { syncReminders } from '../src/notifications';
import { getSettings, makeToken, saveSettings, type Settings } from '../src/storage';
import { Body, Button, C, Card, Label, s } from '../src/ui';

const DAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function Stepper({ value, onChange, step = 1, min, max, fmt }: { value: number; onChange: (n: number) => void; step?: number; min: number; max: number; fmt?: (n: number) => string }) {
  const b = (d: number) => (
    <Pressable onPress={() => onChange(Math.min(max, Math.max(min, Math.round((value + d) * 100) / 100)))} style={{ backgroundColor: C.cardHi, borderRadius: 10, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: C.text, fontSize: 22 }}>{d > 0 ? '+' : '−'}</Text>
    </Pressable>
  );
  return (
    <View style={s.row}>
      {b(-step)}
      <Text style={{ color: C.text, fontSize: 18, fontWeight: '700', minWidth: 70, textAlign: 'center' }}>{fmt ? fmt(value) : value}</Text>
      {b(step)}
    </View>
  );
}

function Days({ value, onChange }: { value: number[]; onChange: (v: number[]) => void }) {
  return (
    <View style={[s.row, { gap: 6 }]}>
      {DAY.map((d, i) => {
        const on = value.includes(i);
        return (
          <Pressable key={i} onPress={() => onChange(on ? value.filter(x => x !== i) : [...value, i].sort())}
            style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.sun : C.cardHi }}>
            <Text style={{ color: on ? '#2A1A10' : C.text, fontWeight: '700' }}>{d}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[s.row, { justifyContent: 'space-between' }]}>
      <Body>{label}</Body>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.ember }} />
    </View>
  );
}

const clock = (mins: number) => {
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export default function SettingsScreen() {
  const router = useRouter();
  const [st, setSt] = useState<Settings | null>(null);
  useFocusEffect(useCallback(() => { getSettings().then(setSt); }, []));
  if (!st) return <View style={s.screen} />;
  const set = (patch: Partial<Settings>) => setSt({ ...st, ...patch });
  const newNfcCode = async () => {
    const next = { ...st, nfcToken: makeToken(), strictMode: true };
    setSt(next);
    await saveSettings(next);
    await syncAlarms();
  };

  const save = async () => {
    await saveSettings(st);
    const auth = await AlarmNative.requestAuthorization();
    const res = await syncAlarms();
    await syncReminders(st);
    Alert.alert(
      'Saved',
      !res.supported || auth === 'unsupported'
        ? 'Alarms need the full app build on iOS 26 or later.'
        : auth === 'denied'
          ? 'Alarms are blocked. Turn them on for Momentum in iOS Settings.'
          : `${res.scheduled} alarms scheduled for the next few mornings.`,
    );
    router.back();
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Card>
        <Label>Alarm</Label>
        <Stepper value={st.wakeHour * 60 + st.wakeMinute} step={5} min={0} max={1435} fmt={clock}
          onChange={n => set({ wakeHour: Math.floor(n / 60), wakeMinute: n % 60 })} />
        <Body dim>Wake days</Body>
        <Days value={st.wakeDays} onChange={v => set({ wakeDays: v })} />
        <Toggle label="Gentle wake (soft start)" value={st.gentleWake} onChange={v => set({ gentleWake: v })} />
      </Card>

      <Card>
        <Label>Strict mode</Label>
        <Toggle label="Keep ringing until I scan" value={st.strictMode} onChange={v => set({ strictMode: v })} />
        <Body dim>{st.wakeCode ? 'QR code paired ✓' : 'No QR code yet (optional backup)'}</Body>
        <Button title={st.wakeCode ? 'Re-pair QR code' : 'Pair QR code'} kind="ghost" onPress={async () => { await saveSettings(st); router.push('/wake?mode=pair'); }} />
        <Body dim>Rings again every</Body>
        <Stepper value={st.backupEveryMin} min={2} max={10} fmt={n => `${n} min`} onChange={n => set({ backupEveryMin: n })} />
      </Card>

      <Card>
        <Label>NFC tag</Label>
        {st.nfcToken ? (
          <>
            <Body dim>In Shortcuts: Automation, + , NFC, scan your tag, Run Immediately, then add "Open URLs" with this link:</Body>
            <Text selectable style={[s.input, { fontFamily: 'Menlo', fontSize: 14 }]}>{`momentum://wake?code=${st.nfcToken}`}</Text>
            <Button title="Copy or share link" kind="ghost" onPress={() => Share.share({ message: `momentum://wake?code=${st.nfcToken}` })} />
            <Button title="Make a new code" kind="ghost" onPress={newNfcCode} />
            <Body dim>Making a new code means updating the Shortcut too.</Body>
          </>
        ) : (
          <>
            <Body dim>Tap an NFC sticker to stop the alarm. Uses a free Shortcuts automation.</Body>
            <Button title="Set up NFC tag" kind="ghost" onPress={newNfcCode} />
          </>
        )}
      </Card>

      <Card>
        <Label>Training</Label>
        <Body dim>Gym days</Body>
        <Days value={st.trainingDays} onChange={v => set({ trainingDays: v })} />
        <Toggle label="Travel mode (no equipment)" value={st.travelMode} onChange={v => set({ travelMode: v })} />
      </Card>

      <Card>
        <Label>Night before</Label>
        <Toggle label="Bedtime reminder" value={st.bedtimeReminder} onChange={v => set({ bedtimeReminder: v })} />
        <Body dim>Sleep goal</Body>
        <Stepper value={st.sleepGoalHours} step={0.5} min={5} max={10} fmt={n => `${n} hr`} onChange={n => set({ sleepGoalHours: n })} />
        <Toggle label="Gym bag reminder" value={st.gymBagReminder} onChange={v => set({ gymBagReminder: v })} />
        <Stepper value={st.gymBagHour * 60} step={60} min={17 * 60} max={22 * 60} fmt={clock} onChange={n => set({ gymBagHour: n / 60 })} />
      </Card>

      <Card>
        <Label>Music</Label>
        <Body dim>Playlist link (Spotify or Apple Music). Opens after you scan.</Body>
        <TextInput style={s.input} autoCapitalize="none" autoCorrect={false} placeholder="https://open.spotify.com/playlist/..."
          placeholderTextColor={C.sub} value={st.playlistUrl} onChangeText={v => set({ playlistUrl: v.trim() })} />
      </Card>

      <Card>
        <Label>Apple Health</Label>
        <Toggle label="Save workouts, read sleep" value={st.healthSync}
          onChange={async v => {
            if (!v) return set({ healthSync: false });
            const ok = await connectHealth();
            if (!ok) Alert.alert('Apple Health unavailable', 'Health access needs the HealthKit capability on your signing account.');
            set({ healthSync: ok });
          }} />
      </Card>

      <Button title="Save" onPress={save} />
    </ScrollView>
  );
}
