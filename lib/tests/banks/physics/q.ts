import type { TestQuestion } from "../../types";

/** Authoring helper: the correct answer is written first, then three wrong ones. Tests shuffle the options for every student. */
export const mk = (prefix: string) => {
  let n = 0;
  return (q: string, right: string, w1: string, w2: string, w3: string, why?: string): TestQuestion =>
    ({ id: `${prefix}-${String(++n).padStart(3, "0")}`, q, options: [right, w1, w2, w3], answer: 0, ...(why ? { why } : {}) });
};
