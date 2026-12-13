import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { dismissToday, syncAlarms } from '../src/alarm';
import { getSettings, saveSettings } from '../src/storage';
import { Body, Button, C, H1, s } from '../src/ui';

export default function Wake() {
  const { mode, code } = useLocalSearchParams<{ mode?: string; code?: string }>();
  const pairing = mode === 'pair';
  const router = useRouter();
  const [perm, requestPerm] = useCameraPermissions();
  const [msg, setMsg] = useState(pairing ? 'Point at the code you want to use.' : 'Tap your NFC tag or scan your wake code.');
  const busy = useRef(false);

  useEffect(() => {
    if (perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [perm, requestPerm]);

  // Opened by the Shortcuts NFC automation: momentum://wake?code=SECRET
  useEffect(() => {
    if (!code || pairing) return;
    (async () => {
      const st = await getSettings();
      if (st.nfcToken && code === st.nfcToken) await finish(st.playlistUrl);
      else setMsg("That tag isn't linked to Momentum. Check the code in Settings.");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const finish = async (playlistUrl: string) => {
    busy.current = true;
    await dismissToday();
    if (playlistUrl) Linking.openURL(playlistUrl).catch(() => {});
    router.replace('/morning');
  };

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
    if (data !== st.wakeCode && data !== st.nfcToken) {
      setMsg("That's not your wake code. Keep going.");
      setTimeout(() => (busy.current = false), 1200);
      return;
    }
    await finish(st.playlistUrl);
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
