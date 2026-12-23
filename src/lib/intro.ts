const KEY = "tse-intro-seen";
let decision: boolean | null = null;

/**
 * Whether the intro loader plays on this page load. Decided once and remembered,
 * so React StrictMode re-runs and other components all get the same answer.
 */
export function introPlays(): boolean {
  if (typeof window === "undefined") return false;
  if (decision === null) {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {}
    decision = !seen;
  }
  return decision;
}

/** Seconds that hero animations should wait so they start as the intro lifts. */
export const INTRO_DELAY = 1.6;
