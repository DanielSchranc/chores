import "dotenv/config";
import { createDb } from "./client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const db = createDb(databaseUrl);

async function seed(): Promise<void> {
  console.log("Seeding database…");

  // Truncate in reverse FK order so we can safely re-run
  await db.deleteFrom("chore_instances").execute();
  await db.deleteFrom("chore_definitions").execute();
  await db.deleteFrom("team_members").execute();

  // ── Team members ────────────────────────────────────────────────────────
  const teamMemberRows = await db
    .insertInto("team_members")
    .values([
      { name: "Alice", color: "#3b82f6" },
      { name: "Bob", color: "#10b981" },
      { name: "Carol", color: "#f59e0b" },
    ])
    .returningAll()
    .execute();
  const alice = teamMemberRows[0]!;
  const bob = teamMemberRows[1]!;
  const carol = teamMemberRows[2]!;

  console.log(`  ✓ ${teamMemberRows.length} team members`);

  // ── Chore definitions (one per RecurrenceType) ───────────────────────────
  const choreDefinitionRows = await db
    .insertInto("chore_definitions")
    .values([
      {
        title: "Deep clean kitchen",
        description: "One-off spring clean",
        recurrence: { type: "once", startDate: "2026-04-15" },
        default_assignee_id: alice.id,
      },
      {
        title: "Wash dishes",
        description: null,
        recurrence: { type: "daily", startDate: "2026-04-01" },
        default_assignee_id: bob.id,
      },
      {
        title: "Vacuum living room",
        description: null,
        recurrence: {
          type: "weekly",
          daysOfWeek: [1],
          startDate: "2026-04-01",
        },
        default_assignee_id: carol.id,
      },
      {
        title: "Pay utility bills",
        description: "Check and pay all monthly bills",
        recurrence: { type: "monthly", dayOfMonth: 1, startDate: "2026-04-01" },
        default_assignee_id: alice.id,
      },
      {
        title: "Water plants",
        description: "Every 3 days",
        recurrence: {
          type: "custom",
          interval: 3,
          intervalUnit: "days",
          startDate: "2026-04-01",
        },
        default_assignee_id: bob.id,
      },
    ])
    .returningAll()
    .execute();
  const deepClean = choreDefinitionRows[0]!;
  const dishes = choreDefinitionRows[1]!;
  const vacuum = choreDefinitionRows[2]!;
  const bills = choreDefinitionRows[3]!;

  console.log(`  ✓ ${choreDefinitionRows.length} chore definitions`);

  // ── Chore instances ──────────────────────────────────────────────────────
  const choreInstanceRows = await db
    .insertInto("chore_instances")
    .values([
      // Completed dishes instance
      {
        definition_id: dishes.id,
        due_date: "2026-04-01",
        assignee_id: bob.id,
        completed_at: new Date("2026-04-01T09:00:00Z"),
      },
      // Pending dishes instance
      {
        definition_id: dishes.id,
        due_date: "2026-04-02",
        assignee_id: bob.id,
        completed_at: null,
      },
      // Completed vacuum instance
      {
        definition_id: vacuum.id,
        due_date: "2026-04-07",
        assignee_id: carol.id,
        completed_at: new Date("2026-04-07T11:00:00Z"),
      },
      // Pending vacuum instance
      {
        definition_id: vacuum.id,
        due_date: "2026-04-14",
        assignee_id: carol.id,
        completed_at: null,
      },
      // Pending bills instance
      {
        definition_id: bills.id,
        due_date: "2026-05-01",
        assignee_id: alice.id,
        completed_at: null,
      },
      // Pending deep clean instance
      {
        definition_id: deepClean.id,
        due_date: "2026-04-15",
        assignee_id: alice.id,
        completed_at: null,
      },
    ])
    .returningAll()
    .execute();

  const completed = choreInstanceRows.filter(
    (r) => r.completed_at !== null,
  ).length;
  const pending = choreInstanceRows.filter(
    (r) => r.completed_at === null,
  ).length;
  console.log(
    `  ✓ ${choreInstanceRows.length} chore instances (${completed} completed, ${pending} pending)`,
  );
  console.log("Seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
