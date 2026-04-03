import { z } from "zod";

export const TeamMemberSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: z.string().min(1),
});

export type TeamMember = z.infer<typeof TeamMemberSchema>;

export const CreateTeamMemberSchema = TeamMemberSchema.omit({ id: true });

export type CreateTeamMember = z.infer<typeof CreateTeamMemberSchema>;

export const UpdateTeamMemberSchema = TeamMemberSchema.omit({
  id: true,
}).partial();

export type UpdateTeamMember = z.infer<typeof UpdateTeamMemberSchema>;
