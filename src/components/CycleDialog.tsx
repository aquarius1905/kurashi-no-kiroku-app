import { useState } from "react";
import { Alert, Modal, StyleSheet, Text, TextInput, View } from "react-native";
import { MAX_CYCLE, parseCycle, type Item } from "../lib/items";
import { useColors } from "../theme";
import { Button } from "./Button";

type Props = {
  item: Item;
  onClose: () => void;
  onSave: (cycle: number | null) => void;
};

export function CycleDialog({ item, onClose, onSave }: Props) {
  const c = useColors();
  const [text, setText] = useState(item.cycle ? String(item.cycle) : "");

  function save() {
    const cycle = parseCycle(text);
    if (text.trim() && cycle === null) {
      Alert.alert(`1〜${MAX_CYCLE}の整数で入力してください`);
      return;
    }
    onSave(cycle);
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.box, { backgroundColor: c.card }]}>
          <Text style={[styles.title, { color: c.fg }]}>「{item.name}」の目安の日数</Text>
          <Text style={{ color: c.sub }}>空欄にすると目安なしになります</Text>
          <TextInput
            autoFocus
            style={[styles.input, { color: c.fg, borderColor: c.line }]}
            value={text}
            onChangeText={setText}
            onSubmitEditing={save}
            accessibilityLabel="目安の日数"
            keyboardType="number-pad"
            maxLength={4}
          />
          <View style={styles.buttons}>
            <Button title="やめる" onPress={onClose} />
            <Button title="保存" main onPress={save} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // キーボードに隠れないよう上寄りに出す
  backdrop: { flex: 1, padding: 24, paddingTop: 140, backgroundColor: "rgba(0,0,0,0.5)" },
  box: { borderRadius: 16, padding: 20, gap: 12 },
  title: { fontSize: 17, fontWeight: "600" },
  input: { minHeight: 48, paddingHorizontal: 14, fontSize: 18, borderWidth: 1, borderRadius: 10 },
  buttons: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
});
