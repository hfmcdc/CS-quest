# Test question banks

One file per subject (`physics.ts`, `chemistry.ts`, `maths.ts`, `computer.ts`, `biology.ts`).
Each exports `BANK`, an object keyed by chapter id. A chapter's test unlocks when it has **40 or more** valid questions.
Every test draws 40 at random and shuffles the options, so a larger bank (60 to 100) gives students different tests each time.

```ts
export const BANK: TestBank = {
  "current-electricity": [
    {
      id: "phys-ce-001",            // unique inside the chapter
      q: "The drift velocity of electrons in a conductor is directly proportional to…",
      options: ["the electric field", "the temperature", "the cross-section", "the length"],
      answer: 0,                     // index of the correct option (0 = first)
      why: "v_d = eEτ/m, so it is proportional to E.",   // optional, shown after submission
      // show: "x = [1, 2, 3]",      // optional code or data block above the question
      // mono: true,                 // optional: monospace options (code answers)
      // fixedOrder: true,           // optional: do not shuffle (assertion-reason options)
    },
  ],
};
```
Answers never reach the browser during a test. They live only in these server files and in the attempt's private copy.
