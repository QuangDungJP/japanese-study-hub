import { averagePercent, buildReport, esc } from "./report.ts";

const eq = (a: unknown, b: unknown) => {
  if (a !== b) throw new Error(`expected ${b}, got ${a}`);
};

Deno.test("average ignores ungraded and zero-total attempts", () => {
  eq(averagePercent([{ score: 5, total: 10 }, { score: 90, total: 180 }, { score: null, total: 10 }, { score: 3, total: 0 }]), 50);
  eq(averagePercent([]), null);
});

Deno.test("names are escaped and long lists are cut", () => {
  eq(esc("<b>&"), "&lt;b&gt;&amp;");
  const text = buildReport({
    title: "T", date: "D", attempts: [], homework: 0, ungraded: 0, sessions: [],
    inactive: Array.from({ length: 17 }, (_, i) => `<${i}>`),
  });
  eq(text.includes("<0>"), false);
  eq(text.includes("và 2 bạn khác"), true);
});
