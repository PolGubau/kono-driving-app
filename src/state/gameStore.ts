// Global UI store. Persists through Dexie, not through localStorage:
// IndexedDB is already our source of truth for the rest of the app.

import { buildCourseMap } from "@/application/lessonBuilder";
import { type LessonRun, prepareLessonRun } from "@/application/lessonRuntime";
import { buildPracticeRun } from "@/application/practiceRuntime";
import { applyOutcome, computeOutcome } from "@/application/scoring";
import type { UnitWithLessons } from "@/domain/course";
import {
	INITIAL_STATS,
	type LessonProgress,
	type PlayerStats,
} from "@/domain/progress";
import { getContainer } from "@/infrastructure/container";
import { ensureSeed } from "@/infrastructure/seed";
import { create } from "zustand";

interface GameState {
	hydrated: boolean;
	units: readonly UnitWithLessons[];
	progress: readonly LessonProgress[];
	stats: PlayerStats;
	lastCompletedLessonId: string | null;
	hydrate(): Promise<void>;
	loadLessonRun(unitId: string, lessonIndex: number): Promise<LessonRun | null>;
	loadPracticeRun(
		unitId: string | null,
		count: number,
	): Promise<LessonRun | null>;
	completeLesson(input: {
		lessonId: string;
		unitId: string;
		correct: number;
		total: number;
		mistakes: number;
	}): Promise<void>;
	consumeLastCompleted(): void;
	resetUnit(unitId: string): Promise<void>;
	reset(): Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
	hydrated: false,
	units: [],
	progress: [],
	stats: INITIAL_STATS,
	lastCompletedLessonId: null,

	async hydrate() {
		if (get().hydrated) return;
		const { questions, progress } = getContainer();
		await ensureSeed(questions);
		const [{ units, questions: qs }, allProgress, stats] = await Promise.all([
			questions.getCourse(),
			progress.getAllLessonProgress(),
			progress.getStats(),
		]);
		set({
			hydrated: true,
			units: buildCourseMap(units, qs),
			progress: allProgress,
			stats,
		});
	},

	async loadLessonRun(unitId, lessonIndex) {
		const unit = get().units.find((u) => u.id === unitId);
		const lesson = unit?.lessons[lessonIndex];
		if (!lesson) return null;
		const questions = await getContainer().questions.getQuestionsByIds(
			lesson.questionIds,
		);
		return prepareLessonRun(lesson.id, unitId, questions);
	},

	async loadPracticeRun(unitId, count) {
		const repo = getContainer().questions;
		const questions = unitId
			? await repo.getQuestionsByUnit(unitId)
			: (await repo.getCourse()).questions;
		if (questions.length === 0) return null;
		return buildPracticeRun(questions, { count });
	},

	async completeLesson(input) {
		const { progress: progressRepo } = getContainer();
		const outcome = computeOutcome(input);
		const current = get();

		const score = input.total === 0 ? 0 : input.correct / input.total;
		const previous = current.progress.find(
			(p) => p.lessonId === input.lessonId,
		);
		const nextProgress: LessonProgress = {
			lessonId: input.lessonId,
			unitId: input.unitId,
			completedAt: outcome.completedAt,
			bestScore: Math.max(previous?.bestScore ?? 0, score),
			attempts: (previous?.attempts ?? 0) + 1,
			updatedAt: outcome.completedAt,
		};
		const nextStats = applyOutcome(current.stats, outcome);

		await Promise.all([
			progressRepo.upsertLessonProgress(nextProgress),
			progressRepo.saveStats(nextStats),
		]);

		const rest = current.progress.filter((p) => p.lessonId !== input.lessonId);
		set({
			progress: [...rest, nextProgress],
			stats: nextStats,
			lastCompletedLessonId: input.lessonId,
		});
	},

	consumeLastCompleted() {
		if (get().lastCompletedLessonId !== null)
			set({ lastCompletedLessonId: null });
	},

	async resetUnit(unitId) {
		const { progress: progressRepo } = getContainer();
		await progressRepo.clearUnitProgress(unitId);
		const remaining = get().progress.filter((p) => p.unitId !== unitId);
		set({ progress: remaining });
	},

	async reset() {
		const { progress } = getContainer();
		await progress.reset();
		set({ progress: [], stats: INITIAL_STATS, lastCompletedLessonId: null });
	},
}));
