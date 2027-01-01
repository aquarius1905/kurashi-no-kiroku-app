import { useState } from "react";
import { Alert, Keyboard, StyleSheet, TextInput, View } from "react-native";
import { MAX_CYCLE, newId, parseCycle } from "../lib/items";
import { commit } from "../lib/store";
import { useColors } from "../theme";
import { Button } from "./Button";

export function AddForm({ onCycleSet }: { onCycleSet: () => void }) {
  const c = useColors();
  const [name, setName] = useState("");
  const [cycleText, setCycleText] = useState("");
  const input = [styles.input, { color: c.fg, backgroundColor: c.card, borderColor: c.line }];

  function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const cycle = parseCycle(cycleText);
    if (cycleText.trim() && cycle === null) {
      Alert.alert(`目安は1〜${MAX_CYCLE}の整数で入力してください`);
      return;
    }
    commit(
      (items) => [...items, { id: newId(), name: trimmed, cycle, dates: [] }],
      `「${trimmed}」を追加しました`,
    );
    setName("");
    setCycleText("");
    Keyboard.dismiss();
    if (cycle) onCycleSet();
  }

  return (
    <View style={styles.form}>
      <TextInput
        style={input}
        value={name}
        onChangeText={setName}
        placeholder="例: シーツ交換"
        placeholderTextColor={c.sub}
        accessibilityLabel="やること"
        maxLength={60}
        returnKeyType="done"
      />
      <View style={styles.row}>
        <TextInput
          style={[input, styles.grow]}
          value={cycleText}
          onChangeText={setCycleText}
          placeholder="目安の日数（任意）"
          placeholderTextColor={c.sub}
          accessibilityLabel="目安の日数（任意）"
          keyboardType="number-pad"
          maxLength={4}
        />
        <Button title="追加" main disabled={!name.trim()} onPress={add} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8, marginBottom: 24 },
  row: { flexDirection: "row", gap: 8 },
  grow: { flex: 1 },
  input: { minHeight: 48, paddingHorizontal: 14, fontSize: 16, borderWidth: 1, borderRadius: 10 },
});
