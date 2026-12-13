import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { addCheckIn, dayKey } from '../src/storage';
import { Body, Button, C, Card, H2, s } from '../src/ui';

const FACES = ['😮‍💨', '😕', '🙂', '😄', '🔥'];

export default function CheckIn() {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const [forward, setForward] = useState('');

  const save = async () => {
    await addCheckIn({ date: dayKey(), rating, note: note.trim(), lookingForward: forward.trim() });
    router.replace('/');
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Card>
        <H2>How did it go?</H2>
        <View style={[s.row, { justifyContent: 'space-between', marginTop: 6 }]}>
          {FACES.map((f, i) => (
            <Pressable
              key={f}
              onPress={() => setRating(i + 1)}
              style={{ padding: 10, borderRadius: 14, backgroundColor: rating === i + 1 ? C.cardHi : 'transparent', borderWidth: 1, borderColor: rating === i + 1 ? C.sun : 'transparent' }}
            >
              <Text style={{ fontSize: 32 }}>{f}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={[s.input, { minHeight: 70 }]} multiline placeholder="Anything to note? (optional)" placeholderTextColor={C.sub}
          value={note} onChangeText={setNote}
        />
      </Card>
      <Card>
        <H2>What are you looking forward to today?</H2>
        <TextInput
          style={[s.input, { minHeight: 70 }]} multiline placeholder="Even something small counts" placeholderTextColor={C.sub}
          value={forward} onChangeText={setForward}
        />
      </Card>
      <Button title="Save check-in" onPress={save} disabled={rating === 0} />
      {rating === 0 && <Body dim>Pick a rating to save.</Body>}
    </ScrollView>
  );
}
