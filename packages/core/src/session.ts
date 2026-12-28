export const STEPS = ['listen', 'say', 'stress', 'use', 'redo'] as const;
export type StepId = (typeof STEPS)[number];
export type Minutes = 12 | 16;
export interface Session {
  id: string;
  contrastId: string;
  /** ISO time in UTC, so a change of time zone cannot reorder sessions. */
  startedAt: string;
  minutes: Minutes;
  step: StepId;
  done: boolean;
  /** The learner said their voice is hoarse or sore: listening only. */
  resting: boolean;
  /** Index of the phrase the learner wants to try again at the end. */
  weak?: number;
}

const RESUME_HOURS = 12;

export function stepMinutes(minutes: Minutes): Record<StepId, number> {
  return { listen: minutes === 16 ? 8 : 4, say: 3, stress: 2, use: 2, redo: 1 };
}

export function advance(s: Session): Session {
  const next = STEPS[STEPS.indexOf(s.step) + 1];
  return next && !s.resting ? { ...s, step: next } : { ...s, done: true };
}

export function canResume(s: Session, now: Date): boolean {
  const age = now.getTime() - Date.parse(s.startedAt);
  return !s.done && age >= 0 && age < RESUME_HOURS * 3_600_000;
}
