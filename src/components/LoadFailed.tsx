import { Alert, StyleSheet, Text, View } from "react-native";
import { exportBroken, importBackup } from "../lib/backup";
import { load, startOver } from "../lib/store";
import { useColors } from "../theme";
import { Button } from "./Button";

/** 保存データを読み込めなかったときの案内。元の記録は、ここで選ぶまで上書きしない */
export function LoadFailed({ raw }: { raw: string | null }) {
  const c = useColors();

  function confirmStartOver() {
    Alert.alert("空の状態で始める", "読み込めなかった元の記録は消えます。よろしいですか？", [
      { text: "やめる", style: "cancel" },
      { text: "消して始める", style: "destructive", onPress: () => startOver([]) },
    ]);
  }

  return (
    <View style={[styles.box, { borderColor: c.line }]}>
      <Text style={[styles.text, { color: c.late }]}>保存データを読み込めませんでした。</Text>
      <Text style={[styles.text, { color: c.sub }]}>
        元の記録は消さずに残しています。再試行しても直らないときは、バックアップを読み込むか、空の状態で始めてください。
      </Text>
      <Button title="再試行" main onPress={load} />
      {raw !== null && (
        <Button title="読み込めなかったデータを書き出す" onPress={() => exportBroken(raw)} />
      )}
      <Button title="バックアップを読み込む" onPress={importBackup} />
      <Button title="空の状態で始める" onPress={confirmStartOver} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12, padding: 16, borderWidth: 1, borderRadius: 14 },
  text: { lineHeight: 22 },
});
