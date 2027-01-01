import assert from "node:assert/strict";
import { test } from "node:test";
import {
  daysBetween,
  daysSince,
  parseItems,
  planReminders,
  sortByUrgency,
  type Item,
} from "./items.ts";

const item = (name: string, cycle: number | null, ...dates: string[]): Item => ({
  id: name,
  name,
  cycle,
  dates,
});

test("月や年をまたいで日数を数える", () => {
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(daysBetween("2028-02-28", "2028-03-01"), 2);
});

test("未来の日付の記録は経過0日とみなす", () => {
  assert.equal(daysSince("2027-01-02", "2027-01-01"), 0);
  assert.equal(daysSince("2026-12-31", "2027-01-01"), 1);
});

test("Web 版のバックアップを読み、使えない値は除く", () => {
  const json = JSON.stringify([
    { id: "x", name: "散髪", cycle: 45, dates: ["2026-01-01", "2026-02-01", "2026-02-01"] },
    { name: "歯医者", cycle: 1.5, dates: ["2026-99-99", 3, "abc"] },
  ]);
  assert.deepEqual(
    parseItems(json).map(({ name, cycle, dates }) => ({ name, cycle, dates })),
    [
      { name: "散髪", cycle: 45, dates: ["2026-02-01", "2026-01-01"] },
      { name: "歯医者", cycle: null, dates: [] },
    ],
  );
  assert.throws(() => parseItems("{}"));
  assert.throws(() => parseItems('[{"name":1}]'));
});

test("目安に対して日数がたったものほど上に並ぶ", () => {
  const items = [
    item("記録なし", 10),
    item("目安なし", null, "2026-01-01"),
    item("余裕あり", 100, "2026-01-01"),
    item("過ぎた", 7, "2026-01-20"),
  ];
  assert.deepEqual(
    sortByUrgency(items, "2026-01-31").map((x) => x.name),
    ["過ぎた", "余裕あり", "目安なし", "記録なし"],
  );
});

test("通知は目安の日の9時。同じ日はまとめ、過ぎたものは出さない", () => {
  const items = [
    item("A", 40, "2026-01-01"),
    item("B", 10, "2026-01-31"),
    item("C", 5, "2026-01-31"),
    item("過ぎた", 3, "2026-01-01"),
    item("目安なし", null, "2026-01-31"),
    item("記録なし", 5),
  ];
  assert.deepEqual(planReminders(items, new Date(2026, 0, 31, 12)), [
    { at: new Date(2026, 1, 5, 9), names: ["C"] },
    { at: new Date(2026, 1, 10, 9), names: ["A", "B"] },
  ]);
  assert.deepEqual(planReminders([item("今日", 1, "2026-01-30")], new Date(2026, 0, 31, 9)), []);
});

test("今日の通知がまだ届いていなければ、9時を過ぎても今日の分だけ残す", () => {
  const now = new Date(2026, 0, 31, 9, 5);
  const items = [
    item("今日", 1, "2026-01-30"),
    item("昨日", 1, "2026-01-29"),
    item("明日", 2, "2026-01-30"),
    item("今日やった", 7, "2026-01-31", "2026-01-24"),
  ];
  assert.deepEqual(planReminders(items, now, true), [
    { at: new Date(2026, 0, 31, 9), names: ["今日"] },
    { at: new Date(2026, 1, 1, 9), names: ["明日"] },
    { at: new Date(2026, 1, 7, 9), names: ["今日やった"] },
  ]);
});
