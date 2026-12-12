// Shared "what is the app doing" state that drives Dusty and the Recovery Jar. Set from real events only.
export type DustyState = "idle" | "discovery" | "thinking" | "success" | "warning";

/**
 * idle      nothing found yet: empty jar
 * discovery forgotten token accounts were found: dust appears near the jar (it does NOT mean they are worthless)
 * preview   a PRACTICE run finished: dust flows in, the coin is a ghost, labelled as a simulation
 * confirmed a real transaction was CONFIRMED on chain: the only phase that shows a solid coin
 */
export type JarPhase = "idle" | "discovery" | "preview" | "confirmed";

export interface SceneState { dusty: DustyState; jar: JarPhase }
export const IDLE_SCENE: SceneState = { dusty: "idle", jar: "idle" };
