/**
 * Verifies the chapter-test question banks.   npm run verify:tests
 *
 * For every subject and chapter it checks: bank keys are real chapter ids, each question is well formed (text, 2 to 6 distinct
 * options, answer index in range), ids are unique inside the chapter, and any maths in the text parses. It then reports which
 * chapters are ready (40 or more valid questions) so you can see what students will be able to open.
 */
import { TEST_QUESTIONS, TEST_SUBJECTS } from "../lib/tests/config";
import { testChapters } from "../lib/tests/chapters";
import { isValidQuestion } from "../lib/tests/server";
import type { TestBank } from "../lib/tests/types";

let failures = 0;
const fail = (where: string, msg: string) => { failures++; console.error(`  ✗ ${where}: ${msg}`); };

async function main() {
  let mathProblems: ((t: string) => string[]) | null = null;
  try { mathProblems = (await import("../components/maths/MathText")).mathProblems; } catch { /* maths check skipped if the renderer cannot load here */ }

  const loaders: Record<string, () => Promise<{ BANK: TestBank }>> = {
    physics: () => import("../lib/tests/banks/physics"), chemistry: () => import("../lib/tests/banks/chemistry"),
    maths: () => import("../lib/tests/banks/maths"), computer: () => import("../lib/tests/banks/computer"), biology: () => import("../lib/tests/banks/biology"),
  };

  let ready = 0, total = 0;
  for (const subject of TEST_SUBJECTS) {
    const { BANK } = await loaders[subject]();
    const chapters = testChapters(subject);
    const ids = new Set(chapters.map((c) => c.id));
    console.log(`\n${subject}`);
    for (const key of Object.keys(BANK)) if (!ids.has(key)) fail(`${subject}/${key}`, "not a chapter id (see lib/tests/chapters.ts)");
    for (const c of chapters) {
      const list = BANK[c.id] ?? [];
      total++;
      const seen = new Set<string>();
      let valid = 0;
      list.forEach((q, i) => {
        const where = `${subject}/${c.id} #${i + 1} (${q?.id ?? "no id"})`;
        if (!isValidQuestion(q)) { fail(where, "invalid: needs id, text, 2 to 6 distinct non-empty options and an in-range answer index"); return; }
        if (seen.has(q.id)) { fail(where, "duplicate id in this chapter"); return; }
        seen.add(q.id);
        valid++;
        if (mathProblems) for (const t of [q.q, ...q.options, q.why ?? ""]) for (const p of mathProblems(t)) fail(where, `maths: ${p}`);
      });
      const isReady = valid >= TEST_QUESTIONS;
      if (isReady) ready++;
      console.log(`  ${isReady ? "✓" : "·"} ${c.id.padEnd(48)} ${String(valid).padStart(3)} questions${isReady ? "" : valid ? `  (needs ${TEST_QUESTIONS - valid} more)` : ""}`);
    }
  }
  console.log(`\n${ready} of ${total} chapter tests are ready.`);
  if (failures) { console.error(`\n${failures} problem(s) found.`); process.exit(1); }
  console.log("No problems found.");
}
main();
