import { os } from "@orpc/server";
import type { Context } from "./context";

export const o = os.$context<Context>();

// Sub-routers will be added here in Tasks 3.2–3.4
export const router = {};
