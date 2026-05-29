// Pure selectors derived from course + progress data.

import type { Lesson, UnitWithLessons } from "@/domain/course";
import type { LessonProgress } from "@/domain/progress";

export interface UnitProgressView {
	readonly unit: UnitWithLessons;
	readonly completedLessons: number;
	readonly totalLessons: number;
	readonly isUnlocked: boolean;
	readonly isCompleted: boolean;
}

export interface LessonStatus {
	readonly lesson: Lesson;
	readonly status: "locked" | "available" | "current" | "completed";
	readonly bestScore: number;
}

export function selectUnitsWithProgress(
	units: readonly UnitWithLessons[],
	progress: readonly LessonProgress[],
): readonly UnitProgressView[] {
	const completed = new Set(progress.filter((p) => p.completedAt > 0).map((p) => p.lessonId));
	const views: UnitProgressView[] = [];
	let previousCompleted = true;
	for (const unit of units) {
		const total = unit.lessons.length;
		const done = unit.lessons.filter((l) => completed.has(l.id)).length;
		const isCompleted = total > 0 && done === total;
		views.push({
			unit,
			completedLessons: done,
			totalLessons: total,
			isUnlocked: previousCompleted,
			isCompleted,
		});
		previousCompleted = isCompleted;
	}
	return views;
}

export function selectLessonsWithStatus(
	unit: UnitWithLessons,
	progress: readonly LessonProgress[],
	isUnitUnlocked: boolean,
): readonly LessonStatus[] {
	const byId = new Map(progress.map((p) => [p.lessonId, p]));
	let foundCurrent = false;
	return unit.lessons.map((lesson): LessonStatus => {
		const p = byId.get(lesson.id);
		const completedAt = p?.completedAt ?? 0;
		if (completedAt > 0) {
			return { lesson, status: "completed", bestScore: p?.bestScore ?? 0 };
		}
		if (!isUnitUnlocked) {
			return { lesson, status: "locked", bestScore: 0 };
		}
		if (!foundCurrent) {
			foundCurrent = true;
			return { lesson, status: "current", bestScore: 0 };
		}
		return { lesson, status: "available", bestScore: 0 };
	});
}
