import { createDb } from "@chores/db";

import { env } from "./env";

export const db = createDb(env.DATABASE_URL);
