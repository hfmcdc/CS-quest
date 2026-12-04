import type { TestBank } from "../types";
import { QS as files } from "./computer/files";
import { QS as sql } from "./computer/sql";
import { QS as pythonSql } from "./computer/pysql";
import { QS as stack } from "./computer/stack";

export const BANK: TestBank = {
  files,
  sql,
  pysql: pythonSql,
  stack,
};
