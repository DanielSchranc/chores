import "dotenv/config";
import { createDb } from "./client";
import { runMigrations } from "./migrator";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const db = createDb(databaseUrl);

runMigrations(db)
  .then(() => {
    console.log("All migrations complete");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  });
