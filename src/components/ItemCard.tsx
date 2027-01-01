import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { daysSince, formatDate, getToday, sortDates, toDateString, type Item } from "../lib/items";
import { commit } from "../lib/store";
import { useColors } from "../theme";
import { Button } from "./Button";
import { CycleDialog } from "./CycleDialog";

type Props = { item: Item; today: string; onCycleSet: () => void };

export function ItemCard({ item, today, onCycleSet }: Props) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [editingCycle, setEditingCycle] = useState(false);

  const last = item.dates.at(0);
  const days = last ? daysSince(last, today) : null;
  const left = item.cycle !== null && days !== null ? item.cycle - days : null;
  const doneToday = last === today;
  const late = left !== null && left < 0;

  function update(change: (item: Item) => Partial<Item>, message: string) {
    commit((items) => items.map((x) => (x.id === item.id ? { ...x, ...change(x) } : x)), message);
  }

  function record(date: string) {
    if (date > getToday()) return;
    if (item.dates.includes(date)) {
      Alert.alert(`${formatDate(date)}は記録ずみです`);
      return;
    }
    const label = date === getToday() ? "今日" : formatDate(date);
    update(
      (x) => ({ dates: sortDates([...x.dates, date]) }),
      `「${item.name}」を${label}に記録しました`,
    );
  }

  function removeDate(date: string) {
    update(
      (x) => ({ dates: x.dates.filter((d) => d !== date) }),
      `「${item.name}」の${formatDate(date)}の記録を消しました`,
    );
  }

  // Android 用のカレンダー。iPhone 版を出すときは iOS 用の表示が必要
  function pickDate() {
    DateTimePickerAndroid.open({
      mode: "date",
      value: new Date(),
      maximumDate: new Date(),
      onValueChange: (_event, date) => record(toDateString(date)),
    });
  }

  function saveCycle(cycle: number | null) {
    setEditingCycle(false);
    if (cycle === item.cycle) return;
    update(() => ({ cycle }), `「${item.name}」の目安を変更しました`);
    if (cycle) onCycleSet();
  }

  function removeItem() {
    Alert.alert("項目を削除", `「${item.name}」を履歴ごと削除しますか？`, [
      { text: "やめる", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: () =>
          commit(
            (items) => items.filter((x) => x.id !== item.id),
            `「${item.name}」を削除しました`,
          ),
      },
    ]);
  }

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.name, { color: c.fg }]}>{item.name}</Text>
          <Text style={[styles.days, { color: late ? c.late : c.fg }]}>
            {days === null ? "記録なし" : days === 0 ? "今日" : `${days}日前`}
          </Text>
          {left !== null && (
            <Text style={{ color: late ? c.late : c.sub }}>
              {left < 0
                ? `目安を${-left}日過ぎています`
                : left === 0
                  ? "今日が目安の日です"
                  : `目安まであと${left}日`}
            </Text>
          )}
        </View>
        <View style={styles.actions}>
          <Button
            title={doneToday ? "記録ずみ" : "今日やった"}
            main
            disabled={doneToday}
            onPress={() => record(getToday())}
          />
          {doneToday ? (
            <Button title="取り消す" small onPress={() => removeDate(today)} />
          ) : (
            <Button title="別の日" small label="別の日に記録" onPress={pickDate} />
          )}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.toggle}
      >
        <Text style={{ color: c.sub }}>
          {open ? "▼" : "▶"} 履歴と編集（{item.dates.length}回）
        </Text>
      </Pressable>

      {open && (
        <View>
          <View style={styles.tools}>
            {doneToday && <Button title="別の日に記録" small onPress={pickDate} />}
            <Button title="目安を変更" small onPress={() => setEditingCycle(true)} />
            <Button title="項目を削除" small onPress={removeItem} />
          </View>
          {item.dates.map((date) => (
            <View key={date} style={styles.log}>
              <Text style={{ color: c.fg, fontSize: 16 }}>{formatDate(date)}</Text>
              <Button
                title="消す"
                small
                label={`${formatDate(date)}の記録を消す`}
                onPress={() => removeDate(date)}
              />
            </View>
          ))}
        </View>
      )}

      {editingCycle && (
        <CycleDialog item={item} onClose={() => setEditingCycle(false)} onSave={saveCycle} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 16, paddingBottom: 6, marginBottom: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600" },
  days: { fontSize: 24, fontWeight: "700" },
  actions: { gap: 8 },
  toggle: { minHeight: 44, justifyContent: "center" },
  tools: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  log: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
});
