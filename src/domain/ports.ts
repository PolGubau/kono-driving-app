// Ports (interfaces) implemented by infrastructure adapters.
// The presentation/application layers only depend on these.

import type { Course, Question, Unit } from "./course";
import type { LessonProgress, PlayerStats } from "./progress";

export interface QuestionRepository {
	hasSeed(): Promise<boolean>;
	seed(course: Course): Promise<void>;
	getCourse(): Promise<{
		units: readonly Unit[];
		questions: readonly Question[];
	}>;
	getQuestionsByUnit(unitId: string): Promise<readonly Question[]>;
	getQuestionsByIds(ids: readonly string[]): Promise<readonly Question[]>;
}

export interface ProgressRepository {
	getStats(): Promise<PlayerStats>;
	saveStats(stats: PlayerStats): Promise<void>;
	getAllLessonProgress(): Promise<readonly LessonProgress[]>;
	upsertLessonProgress(progress: LessonProgress): Promise<void>;
	clearUnitProgress(unitId: string): Promise<void>;
	reset(): Promise<void>;
}
