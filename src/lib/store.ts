// 項目の保存と「元に戻す」を管理する。データは端末の中だけに置く。
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, AppState } from "react-native";
import { getToday, parseItems, type Item } from "./items";
import { syncReminders } from "./reminders";

export type State = {
  items: Item[];
  today: string;
  /** 直前の操作の説明と、その操作をする前の内容 */
  undo: { message: string; items: Item[] } | null;
  /** 読み込みに失敗したとき。raw は読めなかった内容（取り出せなければ null） */
  loadFailed: { raw: string | null } | null;
};

const KEY = "maeitsu-v1";

/** 読み込みが終わるまでは null */
let state: State | null = null;
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

export const getState = () => state;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let loading = false;

/** 保存データを読む。失敗したあとにもう一度呼ぶと、読み直す */
export async function load() {
  if (loading || (state && !state.loadFailed)) return;
  loading = true;
  let raw: string | null = null;
  try {
    raw = await AsyncStorage.getItem(KEY);
    const items = parseItems(raw ?? "[]");
    setState({ items, today: getToday(), undo: null, loadFailed: null });
    void syncReminders(items);
  } catch {
    // 元のデータと予約済みの通知には触れない
    setState({ items: [], today: getToday(), undo: null, loadFailed: { raw } });
  } finally {
    loading = false;
  }
}

function save(items: Item[], undo: State["undo"]) {
  setState({ items, today: getToday(), undo, loadFailed: null });
  AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {
    Alert.alert("保存できませんでした", "端末の空き容量を確認してください。");
  });
  void syncReminders(items);
}

/** 内容を変更して保存する。message は「元に戻す」と一緒に表示する */
export function commit(change: (items: Item[]) => Item[], message: string) {
  // 読み込みに失敗した状態で保存すると、元の記録を上書きしてしまう
  if (!state || state.loadFailed) return;
  save(change(state.items), { message, items: state.items });
}

/** 読み込みに失敗したとき、元の記録をあきらめて items で始める */
export function startOver(items: Item[]) {
  if (state?.loadFailed) save(items, null);
}

export function undoLast() {
  if (state?.undo) save(state.undo.items, null);
}

export function dismissUndo() {
  if (state) setState({ ...state, undo: null });
}

let midnightTimer: ReturnType<typeof setTimeout> | undefined;

/** 日付が変わっていたら表示を更新し、次の0時にもう一度確かめる */
function refreshToday() {
  const today = getToday();
  if (state && state.today !== today) setState({ ...state, today });
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(refreshToday, midnight.getTime() - now.getTime() + 100);
}

refreshToday();
// 裏にいる間はタイマーが止まることがあるので、戻ったときにも確かめる
AppState.addEventListener("change", (status) => {
  if (status === "active") refreshToday();
});
