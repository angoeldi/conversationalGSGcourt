import {
  existsSync,
  readFileSync,
  renameSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { dirname } from "node:path";
import { z } from "zod";
import {
  createGame,
  normalizeGame,
} from "../../../packages/engine/src/westminster/game.js";
import type { Reign } from "../../../packages/engine/src/westminster/actions.js";

const minute = z.object({
  id: z.string(),
  advisor: z.string(),
  question: z.string(),
  answer: z.string(),
  source: z.literal("model"),
  week: z.number().int(),
});
export type Minute = z.infer<typeof minute>;
const reign = z
  .object({
    version: z.literal(2),
    week: z.number().int().positive(),
    seed: z.number().int().nonnegative(),
    petitions: z.array(z.unknown()),
    status: z.enum(["active", "complete"]),
  })
  .passthrough()
  .transform((value) => normalizeGame(value) as Reign);
const record = z.object({
  revision: z.number().int().positive(),
  current: reign,
  other: reign.nullable(),
  messages: z.array(minute),
  otherMessages: z.array(minute),
});
export type RecordBook = z.infer<typeof record>;

export function openArchive(path: string) {
  // One server, one local player. Never reset an unreadable save implicitly.
  let value: RecordBook = existsSync(path)
    ? record.parse(JSON.parse(readFileSync(path, "utf8")))
    : {
        revision: 1,
        current: createGame(),
        other: null,
        messages: [],
        otherMessages: [],
      };
  return {
    read: () => value,
    write(next: RecordBook) {
      // Keep an intact previous file if a write fails. Neither the temporary
      // file nor the archive is served by the static asset handler.
      mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
      writeFileSync(path + ".tmp", JSON.stringify(next), { mode: 0o600 });
      renameSync(path + ".tmp", path);
      value = next;
    },
  };
}
