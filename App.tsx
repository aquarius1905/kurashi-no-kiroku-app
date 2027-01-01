import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AppState, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AddForm } from "./src/components/AddForm";
import { Button } from "./src/components/Button";
import { ItemCard } from "./src/components/ItemCard";
import { LoadFailed } from "./src/components/LoadFailed";
import { UndoBar } from "./src/components/UndoBar";
import { exportBackup, importBackup } from "./src/lib/backup";
import { sortByUrgency } from "./src/lib/items";
import { areRemindersAllowed, requestReminders } from "./src/lib/reminders";
import { getState, load, subscribe } from "./src/lib/store";
import { useColors } from "./src/theme";

function Main() {
  const c = useColors();
  const state = useSyncExternalStore(subscribe, getState);
  const [remindersAllowed, setRemindersAllowed] = useState(true);

  const checkReminders = useCallback(() => {
    areRemindersAllowed().then(setRemindersAllowed, () => {});
  }, []);

  useEffect(() => {
    void load();
    checkReminders();
    // 設定画面で通知を切り替えて戻ってきたときのため
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active") checkReminders();
    });
    return () => subscription.remove();
  }, [checkReminders]);

  // 目安を決めたとき、初めてなら通知の許可を求める
  const askReminders = () => {
    requestReminders().then(setRemindersAllowed, () => {});
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.bg }]}>
      <StatusBar style="auto" />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={[styles.heading, { color: c.fg }]}>
          暮らしの記録
        </Text>
        <Text style={[styles.lead, { color: c.sub }]}>
          家事や用事を前回いつやったか、ひと目でわかります。
        </Text>
        {state?.loadFailed && <LoadFailed raw={state.loadFailed.raw} />}
        {state && !state.loadFailed && (
          <>
            <AddForm onCycleSet={askReminders} />
            {!remindersAllowed && state.items.some((x) => x.cycle) && (
              <View style={[styles.notice, { borderColor: c.line }]}>
                <Text style={[styles.noticeText, { color: c.sub }]}>
                  通知がオフなので、目安の日をお知らせできません。
                </Text>
                <Button
                  title="オンにする"
                  small
                  onPress={() => {
                    requestReminders({ openSettings: true }).then(setRemindersAllowed, () => {});
                  }}
                />
              </View>
            )}
            {state.items.length === 0 && (
              <Text style={[styles.note, { color: c.sub }]}>
                まだ何もありません。散髪、歯医者、フィルター掃除などを追加してみてください。
              </Text>
            )}
            {sortByUrgency(state.items, state.today).map((item) => (
              <ItemCard key={item.id} item={item} today={state.today} onCycleSet={askReminders} />
            ))}
            <View style={styles.footer}>
              <Button title="バックアップ保存" small onPress={() => exportBackup(state.items)} />
              <Button title="読み込み" small onPress={importBackup} />
            </View>
          </>
        )}
      </ScrollView>
      {state?.undo && <UndoBar message={state.undo.message} />}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 24 },
  heading: { fontSize: 26, fontWeight: "700" },
  lead: { fontSize: 14, lineHeight: 20, marginTop: 4, marginBottom: 20 },
  note: { paddingVertical: 16, lineHeight: 22 },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 14,
  },
  noticeText: { flex: 1 },
  footer: { flexDirection: "row", gap: 8, marginTop: 20 },
});
