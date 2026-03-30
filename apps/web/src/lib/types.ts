export type CalendarView = "month" | "week" | "workWeek";

export interface TeamMember {
	id: string;
	name: string;
	color: string; // hex
}

export type RecurrenceType = "once" | "daily" | "weekly" | "monthly" | "custom";

export interface RecurrenceRule {
	type: RecurrenceType;
	interval?: number; // custom: every N units
	intervalUnit?: "days" | "weeks"; // custom unit
	daysOfWeek?: number[]; // weekly: [0–6], Sunday=0
	dayOfMonth?: number; // monthly: 1–31
	startDate: string; // YYYY-MM-DD
	endDate?: string;
}

export interface ChoreDefinition {
	id: string;
	title: string;
	description?: string;
	time?: string; // HH:MM 24h, optional
	recurrence: RecurrenceRule;
	defaultAssigneeId?: string;
}

export interface ChoreInstance {
	id: string; // `${definitionId}:${dueDate}`
	definitionId: string;
	dueDate: string; // YYYY-MM-DD
	assigneeId?: string; // overrides definition's defaultAssigneeId
	completedAt?: string; // ISO timestamp
}
