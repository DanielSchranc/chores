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
	const [alice, bob, carol] = await db
		.insertInto("team_members")
		.values([
			{ name: "Alice", color: "#3b82f6" },
			{ name: "Bob", color: "#10b981" },
			{ name: "Carol", color: "#f59e0b" },
		])
		.returningAll()
		.execute();

	console.log("  ✓ 3 team members");

	// ── Chore definitions (one per RecurrenceType) ───────────────────────────
	const [vacuum, dishes, laundry, bills, deep] = await db
		.insertInto("chore_definitions")
		.values([
			{
				title: "Deep clean kitchen",
				description: "One-off spring clean",
				recurrence: JSON.stringify({
					type: "once",
					startDate: "2026-04-15",
				}),
				default_assignee_id: alice.id,
			},
			{
				title: "Wash dishes",
				description: null,
				recurrence: JSON.stringify({
					type: "daily",
					startDate: "2026-04-01",
				}),
				default_assignee_id: bob.id,
			},
			{
				title: "Vacuum living room",
				description: null,
				recurrence: JSON.stringify({
					type: "weekly",
					daysOfWeek: [1],
					startDate: "2026-04-01",
				}),
				default_assignee_id: carol.id,
			},
			{
				title: "Pay utility bills",
				description: "Check and pay all monthly bills",
				recurrence: JSON.stringify({
					type: "monthly",
					dayOfMonth: 1,
					startDate: "2026-04-01",
				}),
				default_assignee_id: alice.id,
			},
			{
				title: "Water plants",
				description: "Every 3 days",
				recurrence: JSON.stringify({
					type: "custom",
					interval: 3,
					intervalUnit: "days",
					startDate: "2026-04-01",
				}),
				default_assignee_id: bob.id,
			},
		])
		.returningAll()
		.execute();

	console.log("  ✓ 5 chore definitions");

	// ── Chore instances ──────────────────────────────────────────────────────
	await db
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
		])
		.execute();

	console.log("  ✓ 5 chore instances (2 completed, 3 pending)");
	console.log("Seed complete.");
}

seed()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error("Seed failed:", err);
		process.exit(1);
	});
