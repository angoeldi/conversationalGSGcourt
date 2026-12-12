import { z } from "zod";

const revision = z.number().int().positive().safe();
const id = z.string().min(1).max(120);
const action = <T extends string>(name: T) =>
  z.object({ revision, action: z.literal(name) }).strict();

export const WestminsterAction = z.discriminatedUnion("action", [
  action("speak").extend({ text: z.string().trim().min(1).max(360) }),
  action("tutorial"),
  action("switch"),
  action("replay"),
  action("hearing").extend({ petitionId: id }),
  action("letter").extend({ provinceId: id }),
  action("prioritize").extend({ factionId: id.nullable() }),
]);
export type WestminsterAction = z.infer<typeof WestminsterAction>;

// A click confirms the offer in this revision. The client cannot supply
// another question, the contents of a save, or a provider endpoint.
export const WestminsterOpinion = z
  .object({
    revision,
    allowGeneration: z.literal(true),
    provider: z.enum(["groq", "openrouter", "ollama"]),
    model: z.string().min(1).max(180),
  })
  .strict();
export type WestminsterOpinion = z.infer<typeof WestminsterOpinion>;
