// Domain types — no runtime deps, no framework knowledge.
// These types describe the *what*; the *how* lives in infrastructure.

export type CourseId = "permiso-b";
export type Language = "es";

export type UnitColor = "orange" | "blue" | "green" | "red" | "purple";
export type UnitIcon = "driver" | "sign" | "road" | "shield" | "truck";

export interface Unit {
	readonly id: string;
	readonly order: number;
	readonly name: string;
	readonly subtitle: string;
	readonly icon: UnitIcon;
	readonly color: UnitColor;
}

export interface Question {
	readonly id: string;
	readonly courseId: CourseId;
	readonly unitId: string;
	readonly topic: string;
	readonly question: string;
	readonly options: readonly string[];
	readonly correctIndex: number;
	readonly imageUrl: string;
	readonly imageKey: string;
}

export interface Course {
	readonly id: CourseId;
	readonly language: Language;
	readonly name: string;
	readonly version: number;
	readonly generatedAt: string;
	readonly units: readonly Unit[];
	readonly questions: readonly Question[];
}

// A lesson is a runtime composition: it does not exist as raw data,
// it is built deterministically from a unit's question pool.
export interface Lesson {
	readonly id: string; // `${unitId}:${index}`
	readonly unitId: string;
	readonly index: number; // 0-based within its unit
	readonly questionIds: readonly string[];
}

export interface UnitWithLessons extends Unit {
	readonly lessons: readonly Lesson[];
	readonly totalQuestions: number;
}
