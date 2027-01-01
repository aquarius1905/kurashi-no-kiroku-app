// 項目のデータ形式と日数の計算。端末の機能には触れない（テストしやすくするため）。

export type Item = {
  /** 画面で項目を見分けるための番号。読み込むたびに振り直す */
  id: string;
  name: string;
  /** 目安の日数。null は目安なし */
  cycle: number | null;
  /** やった日（YYYY-MM-DD）。新しい順 */
  dates: string[];
};

export const MAX_CYCLE = 3650;

let nextId = 1;
export const newId = () => String(nextId++);

export function toDateString(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const getToday = () => toDateString(new Date());

export const formatDate = (date: string) => date.replaceAll("-", "/");

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}

/** 経過日数。時計やタイムゾーンの変化で未来の日付になった記録は0日とみなす */
export const daysSince = (date: string, today: string) => Math.max(0, daysBetween(date, today));

export function sortDates(dates: string[]) {
  return [...new Set(dates)].sort().reverse();
}

/** 目安の日数として使える値なら数値を、そうでなければ null を返す */
export function parseCycle(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= MAX_CYCLE ? n : null;
}

function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

/** 保存データやバックアップを読む。Web 版のバックアップとも同じ形式 */
export function parseItems(json: string): Item[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error("format");
  return data.map((x) => {
    if (!x || typeof x.name !== "string" || !Array.isArray(x.dates)) throw new Error("format");
    return {
      id: newId(),
      name: x.name,
      cycle: parseCycle(x.cycle),
      dates: sortDates(x.dates.filter(isDate)),
    };
  });
}

/** 目安を過ぎた割合が大きい順。目安なしは後ろで、経過日数の長い順 */
export function sortByUrgency(items: Item[], today: string) {
  const age = (x: Item) => (x.dates[0] ? daysSince(x.dates[0], today) : -1);
  const score = (x: Item) => (x.cycle && x.dates[0] ? age(x) / x.cycle : -1);
  return [...items].sort((a, b) => score(b) - score(a) || age(b) - age(a));
}

export type Reminder = { at: Date; names: string[] };

/**
 * 目安の日の朝9時に出す通知。同じ日の項目は1つにまとめ、近い順に返す。
 * 9時を過ぎた分は除くが、todayPending（今日の分がまだ届いていない）なら今日の分は含める
 */
export function planReminders(items: Item[], now: Date, todayPending = false): Reminder[] {
  const byDay = new Map<number, string[]>();
  for (const item of items) {
    if (!item.cycle || !item.dates[0]) continue;
    const [y, m, d] = item.dates[0].split("-").map(Number);
    const at = new Date(y, m - 1, d + item.cycle, 9).getTime();
    const keepToday = todayPending && toDateString(new Date(at)) === toDateString(now);
    if (at <= now.getTime() && !keepToday) continue;
    byDay.set(at, [...(byDay.get(at) ?? []), item.name]);
  }
  return [...byDay].sort(([a], [b]) => a - b).map(([at, names]) => ({ at: new Date(at), names }));
}
