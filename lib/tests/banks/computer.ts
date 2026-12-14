import type { TestBank } from "../types";
import { QS as files } from "./computer/files";
import { QS as sql } from "./computer/sql";
import { QS as pysql } from "./computer/pysql";
import { QS as stack } from "./computer/stack";

/**
 * Computer Science test questions, keyed by the four topic ids in lib/tests/chapters.ts.
 * One file per topic in ./computer/. A topic's test opens when it has 40 or more valid questions. Check: npm run verify:tests
 */
export const BANK: TestBank = {
  files,
  sql,
  pysql,
  stack,
};
