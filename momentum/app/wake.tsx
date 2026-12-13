import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { dismissToday, syncAlarms } from '../src/alarm';
import { getSettings, saveSettings } from '../src/storage';
import { Body, Button, C, H1, s } from '../src/ui';

export default function Wake() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const pairing = mode === 'pair';
  const router = useRouter();
  const [perm, requestPerm] = useCameraPermissions();
  const [msg, setMsg] = useState(pairing ? 'Point at the code you want to use.' : 'Walk to your wake code and scan it.');
  const busy = useRef(false);

  useEffect(() => {
    if (perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [perm, requestPerm]);

  const onScan = async ({ data }: { data: string }) => {
    if (busy.current) return;
    busy.current = true;
    const st = await getSettings();
    if (pairing) {
      await saveSettings({ ...st, wakeCode: data, strictMode: true });
      await syncAlarms();
      setMsg('Paired. Leave this code outside your bedroom.');
      setTimeout(() => router.back(), 900);
      return;
    }
    if (data !== st.wakeCode) {
      setMsg("That's not your wake code. Keep going.");
      setTimeout(() => (busy.current = false), 1200);
      return;
    }
    await dismissToday();
    if (st.playlistUrl) Linking.openURL(st.playlistUrl).catch(() => {});
    router.replace('/morning');
  };

  return (
    <View style={[s.screen, { paddingTop: 80, paddingHorizontal: 20, gap: 16 }]}>
      <H1>{pairing ? 'Pair wake code' : "You're up. Prove it."}</H1>
      <Body dim>{msg}</Body>
      <View style={{ flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: C.card, marginBottom: 40 }}>
        {perm?.granted ? (
          <CameraView style={{ flex: 1 }} facing="back" onBarcodeScanned={onScan} />
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', padding: 20, gap: 12 }}>
            <Text style={{ color: C.text }}>Camera access is needed to scan your wake code.</Text>
            <Button title="Allow camera" onPress={() => (perm?.canAskAgain ? requestPerm() : Linking.openSettings())} />
          </View>
        )}
      </View>
      {pairing && <Button title="Cancel" kind="ghost" onPress={() => router.back()} />}
    </View>
  );
}
