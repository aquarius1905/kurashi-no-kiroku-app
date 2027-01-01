import { Pressable, StyleSheet, Text, View } from "react-native";
import { dismissUndo, undoLast } from "../lib/store";
import { useColors } from "../theme";

export function UndoBar({ message }: { message: string }) {
  const c = useColors();
  return (
    <View style={[styles.bar, { backgroundColor: c.fg }]} accessibilityLiveRegion="polite">
      <Text style={[styles.message, { color: c.bg }]}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={undoLast}
        style={[styles.undo, { borderColor: c.bg }]}
      >
        <Text style={[styles.undoText, { color: c.bg }]}>元に戻す</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="お知らせを閉じる"
        onPress={dismissUndo}
        style={styles.close}
      >
        <Text style={{ color: c.bg, fontSize: 18 }}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 4,
    borderRadius: 14,
  },
  message: { flex: 1 },
  undo: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: "center",
  },
  undoText: { fontWeight: "600" },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
