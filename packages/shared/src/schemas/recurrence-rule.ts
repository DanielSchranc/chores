import { z } from "zod";

export const RecurrenceTypeSchema = z.enum([
	"once",
	"daily",
	"weekly",
	"monthly",
	"custom",
]);

export type RecurrenceType = z.infer<typeof RecurrenceTypeSchema>;

const dateStringRegex = /^\d{4}-\d{2}-\d{2}$/;

export const RecurrenceRuleSchema = z.object({
	type: RecurrenceTypeSchema,
	interval: z.number().int().min(1).optional(),
	intervalUnit: z.enum(["days", "weeks"]).optional(),
	daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
	dayOfMonth: z.number().int().min(1).max(31).optional(),
	startDate: z.string().regex(dateStringRegex, "startDate must be YYYY-MM-DD"),
	endDate: z
		.string()
		.regex(dateStringRegex, "endDate must be YYYY-MM-DD")
		.optional(),
});

export type RecurrenceRule = z.infer<typeof RecurrenceRuleSchema>;
