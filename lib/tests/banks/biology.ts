import type { TestBank } from "../types";
import { QS as sexualReproduction } from "./biology/sexual-reproduction-in-flowering-plants";
import { QS as humanReproduction } from "./biology/human-reproduction";
import { QS as reproductiveHealth } from "./biology/reproductive-health";
import { QS as inheritance } from "./biology/principles-of-inheritance-and-variation";
import { QS as molecular } from "./biology/molecular-basis-of-inheritance";
import { QS as evolution } from "./biology/evolution";
import { QS as health } from "./biology/human-health-and-disease";
import { QS as microbes } from "./biology/microbes-in-human-welfare";
import { QS as bioPrinciples } from "./biology/biotechnology-principles-and-processes";
import { QS as bioApplications } from "./biology/biotechnology-and-its-applications";
import { QS as populations } from "./biology/organisms-and-populations";
import { QS as ecosystem } from "./biology/ecosystem";
import { QS as biodiversity } from "./biology/biodiversity-and-its-conservation";

/**
 * Biology test questions, keyed by chapter slug (lib/biology/chapters.ts).
 * One file per chapter in ./biology/. A chapter's test opens when it has 40 or more valid questions. Check: npm run verify:tests
 * Scope: the CBSE Class XII 2026-27 syllabus as taught in the app. Avoid anything the syllabus has dropped (e.g. ecological succession, nutrient cycling, commensalism, amensalism, sickle-cell anaemia, phenylketonuria, ICSI, RNAi).
 */
export const BANK: TestBank = {
  "sexual-reproduction-in-flowering-plants": sexualReproduction,
  "human-reproduction": humanReproduction,
  "reproductive-health": reproductiveHealth,
  "principles-of-inheritance-and-variation": inheritance,
  "molecular-basis-of-inheritance": molecular,
  "evolution": evolution,
  "human-health-and-disease": health,
  "microbes-in-human-welfare": microbes,
  "biotechnology-principles-and-processes": bioPrinciples,
  "biotechnology-and-its-applications": bioApplications,
  "organisms-and-populations": populations,
  "ecosystem": ecosystem,
  "biodiversity-and-its-conservation": biodiversity,
};
