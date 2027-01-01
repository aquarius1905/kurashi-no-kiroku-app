// 目安の日の通知。サーバーは使わず、端末に予約する。
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";
import { planReminders, toDateString, type Item } from "./items";

const CHANNEL = "reminders";
// 予約できる件数には上限がある（iOS は 64 件）ので、近いものから予約する
const MAX_REMINDERS = 60;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Android の通知チャンネルを用意し、使うチャンネルの ID を返す。
 * Expo Go では作成に失敗するので、そのときは undefined（標準のチャンネル）で予約する。
 */
async function prepareChannel() {
  if (Platform.OS !== "android") return undefined;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "目安の日のお知らせ",
      // eslint-disable-next-line import/namespace -- 実在するが、ESLint が再エクスポートをたどれない
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    return CHANNEL;
  } catch {
    return undefined;
  }
}

// 予約の ID に目安の日を入れ、今日の分がまだ届いていないかを見分ける
const reminderId = (at: Date) => `reminder-${toDateString(at)}`;

async function schedule(items: Item[]) {
  const channelId = await prepareChannel();
  const now = new Date();
  // 届いた通知は予約の一覧から消える。配信は9時より遅れることがある
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const todayPending = scheduled.some((x) => x.identifier === reminderId(now));
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const { at, names } of planReminders(items, now, todayPending).slice(0, MAX_REMINDERS)) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminderId(at),
      content: { title: "今日が目安の日です", body: names.join("、") },
      trigger:
        at > now
          ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId }
          : // 9時を過ぎた今日の分は、すぐに出す
            channelId
            ? { channelId }
            : null,
    });
  }
}

let queue: Promise<void> = Promise.resolve();

/** 予約を今の内容で作り直す。続けて呼ばれても順番に行う */
export function syncReminders(items: Item[]) {
  queue = queue
    .then(() => schedule(items))
    .catch((e) => console.warn("通知を予約できませんでした", e));
  return queue;
}

export async function areRemindersAllowed() {
  return (await Notifications.getPermissionsAsync()).granted;
}

/** 通知の許可を求める。openSettings なら、もう聞けないときに設定画面を開く */
export async function requestReminders({ openSettings = false } = {}) {
  // 許可を求める画面は、チャンネルを作ってからでないと出ないことがある
  await prepareChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (current.canAskAgain) return (await Notifications.requestPermissionsAsync()).granted;
  if (openSettings) await Linking.openSettings();
  return false;
}
