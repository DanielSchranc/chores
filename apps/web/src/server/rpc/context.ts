import type { Database } from "@chores/db";
import type { Kysely } from "kysely";

import { db } from "../db";

export interface Context {
  db: Kysely<Database>;
}

export function createContext(): Context {
  return { db };
}
