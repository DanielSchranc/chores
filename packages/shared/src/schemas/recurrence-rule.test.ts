import { describe, expect, it } from "vitest";
import {
	RecurrenceRuleSchema,
	RecurrenceTypeSchema,
} from "./recurrence-rule.ts";

describe("RecurrenceTypeSchema", () => {
	it("accepts valid recurrence types", () => {
		for (const value of ["once", "daily", "weekly", "monthly", "custom"]) {
			expect(RecurrenceTypeSchema.parse(value)).toBe(value);
		}
	});

	it("rejects invalid recurrence type", () => {
		expect(() => RecurrenceTypeSchema.parse("yearly")).toThrow();
		expect(() => RecurrenceTypeSchema.parse("")).toThrow();
		expect(() => RecurrenceTypeSchema.parse(null)).toThrow();
		expect(() => RecurrenceTypeSchema.parse(undefined)).toThrow();
		expect(() => RecurrenceTypeSchema.parse(42)).toThrow();
	});
});

describe("RecurrenceRuleSchema", () => {
	const baseOnce = {
		type: "once",
		startDate: "2024-01-15",
	};

	it("accepts minimal valid rule (once)", () => {
		const result = RecurrenceRuleSchema.parse(baseOnce);
		expect(result.type).toBe("once");
		expect(result.startDate).toBe("2024-01-15");
		expect(result.interval).toBeUndefined();
		expect(result.endDate).toBeUndefined();
	});

	it("accepts daily rule with endDate", () => {
		const result = RecurrenceRuleSchema.parse({
			type: "daily",
			startDate: "2024-01-01",
			endDate: "2024-12-31",
		});
		expect(result.type).toBe("daily");
		expect(result.endDate).toBe("2024-12-31");
	});

	it("accepts weekly rule with daysOfWeek", () => {
		const result = RecurrenceRuleSchema.parse({
			type: "weekly",
			startDate: "2024-01-01",
			daysOfWeek: [0, 1, 5],
		});
		expect(result.daysOfWeek).toEqual([0, 1, 5]);
	});

	it("accepts monthly rule with dayOfMonth", () => {
		const result = RecurrenceRuleSchema.parse({
			type: "monthly",
			startDate: "2024-01-01",
			dayOfMonth: 15,
		});
		expect(result.dayOfMonth).toBe(15);
	});

	it("accepts custom rule with interval and intervalUnit", () => {
		const result = RecurrenceRuleSchema.parse({
			type: "custom",
			startDate: "2024-01-01",
			interval: 3,
			intervalUnit: "weeks",
		});
		expect(result.interval).toBe(3);
		expect(result.intervalUnit).toBe("weeks");
	});

	it("rejects missing startDate", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({ type: "once" }),
		).toThrow();
	});

	it("rejects invalid startDate format", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "once",
				startDate: "01/15/2024",
			}),
		).toThrow();
	});

	it("rejects invalid endDate format", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "once",
				startDate: "2024-01-01",
				endDate: "not-a-date",
			}),
		).toThrow();
	});

	it("rejects daysOfWeek values outside 0-6", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "weekly",
				startDate: "2024-01-01",
				daysOfWeek: [7],
			}),
		).toThrow();

		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "weekly",
				startDate: "2024-01-01",
				daysOfWeek: [-1],
			}),
		).toThrow();
	});

	it("rejects dayOfMonth outside 1-31", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "monthly",
				startDate: "2024-01-01",
				dayOfMonth: 0,
			}),
		).toThrow();

		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "monthly",
				startDate: "2024-01-01",
				dayOfMonth: 32,
			}),
		).toThrow();
	});

	it("rejects invalid intervalUnit", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "custom",
				startDate: "2024-01-01",
				interval: 2,
				intervalUnit: "months",
			}),
		).toThrow();
	});

	it("rejects missing type", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({ startDate: "2024-01-01" }),
		).toThrow();
	});

	it("rejects null input", () => {
		expect(() => RecurrenceRuleSchema.parse(null)).toThrow();
	});

	it("rejects interval of 0", () => {
		expect(() =>
			RecurrenceRuleSchema.parse({
				type: "custom",
				startDate: "2024-01-01",
				interval: 0,
				intervalUnit: "days",
			}),
		).toThrow();
	});
});
