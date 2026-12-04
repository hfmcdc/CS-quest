import type { TestQuestion } from "../../types";

/** Authoring helper: the correct answer is written first, then three wrong ones. `x` can add a code/data block (show), monospace options (mono) and an explanation (why). */
export const mkc = (prefix: string) => {
  let n = 0;
  return (q: string, right: string, w1: string, w2: string, w3: string, x?: { why?: string; show?: string; mono?: boolean }): TestQuestion =>
    ({ id: `${prefix}-${String(++n).padStart(3, "0")}`, q, options: [right, w1, w2, w3], answer: 0, ...(x?.why ? { why: x.why } : {}), ...(x?.show ? { show: x.show } : {}), ...(x?.mono ? { mono: true } : {}) });
};
