import { Kysely, PostgresDialect } from "kysely";
import pg from "pg";

import type { Database } from "./types";

export function createDb(connectionString: string): Kysely<Database> {
  const pool = new pg.Pool({ connectionString });
  const dialect = new PostgresDialect({ pool });
  return new Kysely<Database>({ dialect });
}
