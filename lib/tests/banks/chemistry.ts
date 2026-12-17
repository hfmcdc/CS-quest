import type { TestBank } from "../types";
import { QS as sol } from "./chemistry/solutions";
import { QS as ec } from "./chemistry/electrochemistry";
import { QS as ck } from "./chemistry/chemical-kinetics";
import { QS as df } from "./chemistry/d-and-f-block-elements";
import { QS as cc } from "./chemistry/coordination-compounds";
import { QS as ha } from "./chemistry/haloalkanes-and-haloarenes";
import { QS as ape } from "./chemistry/alcohols-phenols-and-ethers";
import { QS as akc } from "./chemistry/aldehydes-ketones-and-carboxylic-acids";
import { QS as am } from "./chemistry/amines";
import { QS as bm } from "./chemistry/biomolecules";

/**
 * Chemistry test questions, keyed by chapter id (the chapter slugs in lib/chemistry/chapters.ts).
 * One file per chapter in ./chemistry/. A chapter's test opens when it has 40 or more valid questions. Check: npm run verify:tests
 */
export const BANK: TestBank = {
  "solutions": sol,
  "electrochemistry": ec,
  "chemical-kinetics": ck,
  "d-and-f-block-elements": df,
  "coordination-compounds": cc,
  "haloalkanes-and-haloarenes": ha,
  "alcohols-phenols-and-ethers": ape,
  "aldehydes-ketones-and-carboxylic-acids": akc,
  "amines": am,
  "biomolecules": bm,
};
