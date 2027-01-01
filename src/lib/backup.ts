import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";
import { getToday, parseItems, type Item } from "./items";
import { commit, getState, startOver } from "./store";

export const exportBackup = (items: Item[]) =>
  share(`暮らしの記録-${getToday()}.json`, JSON.stringify(items, null, 2));

/** 読み込めなかった保存データを、そのまま書き出す */
export const exportBroken = (raw: string) =>
  share(`暮らしの記録-読み込めなかったデータ-${getToday()}.json`, raw);

async function share(fileName: string, content: string) {
  try {
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    await file.write(content);
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      dialogTitle: "保存先",
    });
  } catch {
    Alert.alert("ファイルを保存できませんでした");
  }
}

export async function importBackup() {
  let items: Item[];
  try {
    // ファイルアプリによって JSON の種類の扱いが違うので、選択時には絞り込まない
    const picked = await File.pickFileAsync({ mimeTypes: "*/*" });
    if (picked.canceled) return;
    items = parseItems(await picked.result.text());
  } catch {
    Alert.alert("このファイルは読み込めませんでした");
    return;
  }
  const loadFailed = !!getState()?.loadFailed;
  Alert.alert(
    "バックアップの読み込み",
    loadFailed
      ? `バックアップの${items.length}件で始めますか？ 読み込めなかった元の記録は消えます。`
      : `今の内容を、バックアップの${items.length}件で置き換えますか？`,
    [
      { text: "やめる", style: "cancel" },
      {
        text: "置き換える",
        onPress: () =>
          loadFailed ? startOver(items) : commit(() => items, "バックアップを読み込みました"),
      },
    ],
  );
}
