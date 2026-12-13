import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

export const C = {
  bg: '#1C1830',
  card: '#2A2444',
  cardHi: '#352D55',
  text: '#FFF6EA',
  sub: '#BDB3D6',
  sun: '#FFC66B',
  ember: '#FF7A3D',
  good: '#7EE0A8',
  line: '#40385F',
};

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'ghost'; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, kind === 'ghost' && s.ghost, (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={[s.btnText, kind === 'ghost' && { color: C.text }]}>{title}</Text>
    </Pressable>
  );
}

export const H1 = ({ children }: { children: ReactNode }) => <Text style={s.h1}>{children}</Text>;
export const H2 = ({ children }: { children: ReactNode }) => <Text style={s.h2}>{children}</Text>;
export const Body = ({ children, dim }: { children: ReactNode; dim?: boolean }) => <Text style={[s.body, dim && { color: C.sub }]}>{children}</Text>;
export const Label = ({ children }: { children: ReactNode }) => <Text style={s.label}>{children}</Text>;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 20, gap: 14, paddingBottom: 48 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 18, gap: 8 },
  btn: { backgroundColor: C.sun, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  btnText: { color: '#2A1A10', fontSize: 17, fontWeight: '700' },
  h1: { color: C.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  h2: { color: C.text, fontSize: 20, fontWeight: '700' },
  body: { color: C.text, fontSize: 16, lineHeight: 23 },
  label: { color: C.sun, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  input: { backgroundColor: C.cardHi, color: C.text, borderRadius: 12, padding: 12, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
