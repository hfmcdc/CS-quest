// Checks every AI question. Nothing from the AI is trusted until it passes here.

export interface MCQ { topic: string; question: string; options: string[]; answer: number; explanation: string }
export interface Known { question: string; answer: string }

// "NFC" keeps 10² different from 102. Signs and symbols are kept, so +2 and −2 stay different.
const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").replace(/[.?:!]+$/, "").trim();
const words = (k: Known) => new Set(norm(`${k.question} ${k.answer}`).split(/[\s,;()"']+/).filter(Boolean));

/** 80% or more shared words counts as a duplicate. It cannot catch every rewording. */
function similar(a: Set<string>, b: Set<string>) {
  let same = 0;
  a.forEach((w) => { if (b.has(w)) same++; });
  return same / (a.size + b.size - same || 1) >= 0.8;
}

export const fingerprint = (m: MCQ) => `${norm(m.question)}|${m.options.map(norm).sort().join("|")}`;

const text = (v: unknown, min: number, max: number): v is string =>
  typeof v === "string" && v.trim().length >= min && v.trim().length <= max;

export function validateBatch(data: unknown, topics: string[], known: Known[]) {
  const list = (data as { questions?: unknown })?.questions;
  const valid: MCQ[] = [];
  const rejected: string[] = [];
  if (!Array.isArray(list)) return { valid, rejected: ["wrong_format"] };
  const seen = known.map(words);

  for (const r of list.slice(0, 5) as Record<string, unknown>[]) {
    const options = r?.options;
    if (!r || !text(r.question, 15, 600) || !text(r.explanation, 10, 800) || !Array.isArray(options) ||
        options.length !== 4 || !options.every((o) => text(o, 1, 250))) { rejected.push("wrong_format"); continue; }
    const opts = (options as string[]).map((o) => o.trim());
    if (typeof r.topic !== "string" || !topics.includes(r.topic)) { rejected.push("topic_not_in_list"); continue; }
    if (new Set(opts.map(norm)).size !== 4) { rejected.push("repeated_options"); continue; }
    if (typeof r.answer !== "number" || ![0, 1, 2, 3].includes(r.answer)) { rejected.push("bad_answer"); continue; }
    if (opts.some((o) => /\b(all|none|both) of (the )?(above|these)\b/i.test(o))) { rejected.push("vague_option"); continue; }
    // Options get shuffled, so the text must not refer to letters. LaTeX is not displayed.
    if (/\boption [a-d1-4]\b/i.test(r.explanation) || /[$\\]/.test(r.question + r.explanation + opts.join(""))) {
      rejected.push("bad_text"); continue;
    }
    const w = words({ question: r.question, answer: opts[r.answer] });
    if (seen.some((s) => similar(s, w))) { rejected.push("duplicate"); continue; }
    seen.push(w);
    valid.push({ topic: r.topic, question: r.question.trim(), options: opts, answer: r.answer, explanation: r.explanation.trim() });
  }
  return { valid, rejected };
}

/** AI models favour some answer positions, so we shuffle on the server. */
export function shuffleOptions(m: MCQ): MCQ {
  const order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...m, options: order.map((i) => m.options[i]), answer: order.indexOf(m.answer) };
}

/** Keep a question only if the checker, who never saw the answer key, agrees on all three points. */
export function passedCheck(questions: MCQ[], data: unknown): MCQ[] {
  const results = (data as { results?: unknown })?.results;
  if (!Array.isArray(results)) return [];
  return questions.filter((q, i) => {
    const mine = results.filter((x) => x?.i === i);
    return mine.length === 1 && mine[0].answer === q.answer && mine[0].only_one_correct === true && mine[0].in_syllabus === true;
  });
}
