import type { TestBank } from "../types";
import { QS as rel } from "./maths/rel";
import { QS as itf } from "./maths/itf";
import { QS as mat } from "./maths/mat";
import { QS as det } from "./maths/det";
import { QS as cont } from "./maths/cont";
import { QS as derivapps } from "./maths/derivapps";
import { QS as maxmin } from "./maths/maxmin";
import { QS as integrals } from "./maths/integrals";
import { QS as areaint } from "./maths/areaint";
import { QS as de } from "./maths/de";
import { QS as vectors } from "./maths/vectors";
import { QS as geometry3d } from "./maths/geometry3d";
import { QS as lpp } from "./maths/lpp";
import { QS as prob } from "./maths/prob";

/**
 * Maths test questions, keyed by chapter id (the topic ids in lib/maths/topics.ts).
 * One file per chapter in ./maths/. A chapter's test opens when it has 40 or more valid questions. Check: npm run verify:tests
 * Scope: the CBSE Class XII syllabus as taught in the app (no tangents and normals, Rolle's/Mean Value Theorems, planes in 3D, or Bernoulli trials).
 */
export const BANK: TestBank = {
  rel, itf, mat, det, cont, derivapps, maxmin, integrals, areaint, de, vectors, geometry3d, lpp, prob,
};
