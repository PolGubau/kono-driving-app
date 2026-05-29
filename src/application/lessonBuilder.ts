// Deterministic lesson composition from a unit's question pool.
// Pure function: same inputs → same lessons, so progress IDs stay stable.

import type { Lesson, Question, Unit, UnitWithLessons } from "@/domain/course";

export const QUESTIONS_PER_LESSON = 4;

/**
 * Sorts questions by stable id and chunks them into lessons of fixed size.
 * The last lesson can be shorter; we keep it only if it has ≥ 2 questions,
 * otherwise we merge the tail into the previous lesson to avoid 1-question
 * "filler" lessons.
 */
export function buildLessons(unitId: string, questions: readonly Question[]): readonly Lesson[] {
	const ordered = [...questions].sort((a, b) => a.id.localeCompare(b.id));
	if (ordered.length === 0) return [];

	const chunks: Question[][] = [];
	for (let i = 0; i < ordered.length; i += QUESTIONS_PER_LESSON) {
		chunks.push(ordered.slice(i, i + QUESTIONS_PER_LESSON));
	}
	if (chunks.length > 1 && chunks[chunks.length - 1].length < 2) {
		const tail = chunks.pop()!;
		chunks[chunks.length - 1].push(...tail);
	}

	return chunks.map(
		(group, index): Lesson => ({
			id: `${unitId}:${index}`,
			unitId,
			index,
			questionIds: group.map((q) => q.id),
		}),
	);
}

export function buildCourseMap(
	units: readonly Unit[],
	questions: readonly Question[],
): readonly UnitWithLessons[] {
	const byUnit = new Map<string, Question[]>();
	for (const u of units) byUnit.set(u.id, []);
	for (const q of questions) byUnit.get(q.unitId)?.push(q);

	return [...units]
		.sort((a, b) => a.order - b.order)
		.map((u) => {
			const pool = byUnit.get(u.id) ?? [];
			return {
				...u,
				totalQuestions: pool.length,
				lessons: buildLessons(u.id, pool),
			};
		});
}
