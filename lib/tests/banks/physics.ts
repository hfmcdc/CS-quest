import type { TestBank } from "../types";
import { QS as ef } from "./physics/electric-charges-and-fields";
import { QS as ep } from "./physics/electrostatic-potential-and-capacitance";
import { QS as ce } from "./physics/current-electricity";
import { QS as mc } from "./physics/moving-charges-and-magnetism";
import { QS as mm } from "./physics/magnetism-and-matter";
import { QS as ei } from "./physics/electromagnetic-induction";
import { QS as ac } from "./physics/alternating-current";
import { QS as ew } from "./physics/electromagnetic-waves";
import { QS as ro } from "./physics/ray-optics-and-optical-instruments";
import { QS as wo } from "./physics/wave-optics";
import { QS as dn } from "./physics/dual-nature-of-radiation-and-matter";
import { QS as at } from "./physics/atoms";
import { QS as nu } from "./physics/nuclei";
import { QS as se } from "./physics/semiconductor-electronics";

/**
 * Physics test questions, keyed by chapter id (the chapter slugs in lib/physics/chapters.ts).
 * One file per chapter in ./physics/. A chapter's test opens when it has 40 or more valid questions. Check: npm run verify:tests
 */
export const BANK: TestBank = {
  "electric-charges-and-fields": ef,
  "electrostatic-potential-and-capacitance": ep,
  "current-electricity": ce,
  "moving-charges-and-magnetism": mc,
  "magnetism-and-matter": mm,
  "electromagnetic-induction": ei,
  "alternating-current": ac,
  "electromagnetic-waves": ew,
  "ray-optics-and-optical-instruments": ro,
  "wave-optics": wo,
  "dual-nature-of-radiation-and-matter": dn,
  "atoms": at,
  "nuclei": nu,
  "semiconductor-electronics": se,
};
