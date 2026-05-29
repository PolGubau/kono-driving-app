// Free-practice run composition. Unlike `lessonBuilder`, it does not produce
// stable lesson IDs — the pool is shuffled fresh every time and capped at the
// requested size. The result is fed into the same `LessonRunner` UI but the
// caller (PracticeScreen) discards the outcome instead of persisting it.

import type { Question } from "@/domain/course";
import { type LessonRun, prepareLessonRun } from "./lessonRuntime";

export const PRACTICE_ID = "practice" as const;

export const PRACTICE_SIZES = [10, 20, 30] as const;
export type PracticeSize = (typeof PRACTICE_SIZES)[number];

export interface BuildPracticeRunOptions {
	readonly count: number;
	readonly rand?: () => number;
}

export function buildPracticeRun(
	questions: readonly Question[],
	{ count, rand = Math.random }: BuildPracticeRunOptions,
): LessonRun {
	const prepared = prepareLessonRun(PRACTICE_ID, PRACTICE_ID, questions, rand);
	const size = Math.max(1, Math.min(count, prepared.questions.length));
	return { ...prepared, questions: prepared.questions.slice(0, size) };
}
