// Pure gamification rules. All inputs/outputs are plain data.

import type { LessonOutcome, PlayerStats } from "@/domain/progress";

export const XP_PER_CORRECT = 10;
export const XP_PERFECT_BONUS = 5;
export const MAX_LIVES = 5;

export interface AnswerResult {
	readonly correct: boolean;
	readonly correctIndex: number;
}

export function evaluateAnswer(
	selectedIndex: number,
	correctIndex: number,
): AnswerResult {
	return { correct: selectedIndex === correctIndex, correctIndex };
}

export function computeOutcome(args: {
	lessonId: string;
	unitId: string;
	correct: number;
	total: number;
	mistakes: number;
	now?: number;
}): LessonOutcome {
	const { lessonId, unitId, correct, total, mistakes, now = Date.now() } = args;
	const perfect = mistakes === 0 && correct === total;
	const xpEarned = correct * XP_PER_CORRECT + (perfect ? XP_PERFECT_BONUS : 0);
	return {
		lessonId,
		unitId,
		correct,
		total,
		mistakes,
		xpEarned,
		completedAt: now,
	};
}

function todayISO(now: number): string {
	return new Date(now).toISOString().slice(0, 10);
}

function diffDays(a: string, b: string): number {
	if (!a || !b) return Number.POSITIVE_INFINITY;
	const da = new Date(`${a}T00:00:00Z`).getTime();
	const db = new Date(`${b}T00:00:00Z`).getTime();
	return Math.round((db - da) / (1000 * 60 * 60 * 24));
}

export function applyOutcome(
	stats: PlayerStats,
	outcome: LessonOutcome,
): PlayerStats {
	const today = todayISO(outcome.completedAt);
	const gap = diffDays(stats.lastPlayedDate, today);
	let streakDays: number;
	if (gap === 0) {
		streakDays = Math.max(stats.streakDays, 1);
	} else if (gap === 1) {
		streakDays = stats.streakDays + 1;
	} else {
		streakDays = 1;
	}

	return {
		xp: stats.xp + outcome.xpEarned,
		streakDays,
		lastPlayedDate: today,
	};
}
