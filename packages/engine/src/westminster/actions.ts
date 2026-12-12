import type { WestminsterAction } from "@thecourt/shared";
import {
  createGame,
  prioritizeConstituency,
  sendProvinceLetter,
} from "./game.js";
import { openHearing, rehearse, speak } from "./england/audience.js";

export type Reign = ReturnType<typeof createGame>;

// The caller supplies the seed for a new reign. The two slots have independent
// calendars, drafts, council minutes and seals.
export function applyWestminsterAction(
  current: Reign,
  other: Reign | null,
  order: WestminsterAction,
  newSeed: number,
) {
  switch (order.action) {
    case "switch":
      return { current: other ?? createGame(newSeed), other: current };
    case "replay":
      if (current.status !== "complete")
        throw new Error("Finish this reign first.");
      return { current: createGame(newSeed), other };
    case "speak":
      return { current: speak(current, order.text), other };
    case "tutorial":
      return { current: rehearse(current), other };
    case "hearing":
      return { current: openHearing(current, order.petitionId), other };
    case "letter":
      return { current: sendProvinceLetter(current, order.provinceId), other };
    case "prioritize":
      return {
        current: prioritizeConstituency(current, order.factionId),
        other,
      };
  }
}
