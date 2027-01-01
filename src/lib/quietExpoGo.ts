// Expo Go で expo-notifications を読み込むと必ず出る案内だけを止める。
// 案内の対象はサーバーから送るプッシュ通知などで、このアプリが使う端末内の通知には影響しない。
// 読み込んだ時点で出るので、index.ts の先頭で読み込む。
import { isRunningInExpoGo } from "expo";

const IGNORED = [
  "[expo-notifications] Push notifications (remote notifications) are unavailable in Expo Go",
  "`expo-notifications` functionality is not fully supported in Expo Go",
];

if (__DEV__ && isRunningInExpoGo()) {
  const warn = console.warn;
  console.warn = (...args: unknown[]) => {
    const [message] = args;
    if (typeof message === "string" && IGNORED.some((x) => message.startsWith(x))) return;
    warn(...args);
  };
}
