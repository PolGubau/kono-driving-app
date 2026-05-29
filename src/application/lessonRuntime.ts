// Per-attempt lesson preparation. Shuffles questions and option order, remaps
// `correctIndex` so the consumer can compare against the shown position. Lives
// in `application` because it is pure orchestration, not domain (which knows
// nothing about presentation order) nor infrastructure (no I/O).

import type { Question } from "@/domain/course";

export interface RunQuestion {
	readonly id: string;
	readonly question: string;
	readonly options: readonly string[];
	readonly correctIndex: number;
	readonly imageUrl: string;
}

export interface LessonRun {
	readonly lessonId: string;
	readonly unitId: string;
	readonly questions: readonly RunQuestion[];
}

function shuffle<T>(input: readonly T[], rand: () => number): T[] {
	const a = [...input];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

export function prepareLessonRun(
	lessonId: string,
	unitId: string,
	questions: readonly Question[],
	rand: () => number = Math.random,
): LessonRun {
	const shuffledQuestions = shuffle(questions, rand).map((q): RunQuestion => {
		const order = shuffle(
			q.options.map((_, i) => i),
			rand,
		);
		const options = order.map((i) => q.options[i]);
		const correctIndex = order.indexOf(q.correctIndex);
		return {
			id: q.id,
			question: q.question,
			options,
			correctIndex,
			imageUrl: q.imageUrl,
		};
	});
	return { lessonId, unitId, questions: shuffledQuestions };
}
