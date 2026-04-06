import type { Kysely } from "kysely";

import type { Database } from "@chores/db";

import { db } from "../db";

export interface Context {
  db: Kysely<Database>;
}

export function createContext(): Context {
  return { db };
}
