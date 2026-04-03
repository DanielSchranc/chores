import { z } from "zod";

// Only VITE_-prefixed vars are inlined by Vite at build time and safe for the browser.
// Never put secrets or server-only vars here.
const schema = z.object({
  VITE_APP_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export const clientEnv = schema.parse(import.meta.env);
