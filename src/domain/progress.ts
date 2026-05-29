// Progress & gamification domain.

export interface LessonProgress {
	readonly lessonId: string;
	readonly unitId: string;
	readonly completedAt: number; // epoch ms; 0 means not completed
	readonly bestScore: number; // 0..1
	readonly attempts: number;
	readonly updatedAt: number; // epoch ms; used for future sync conflict resolution
}

export interface PlayerStats {
	readonly xp: number;
	readonly streakDays: number;
	readonly lastPlayedDate: string; // YYYY-MM-DD
}

export const INITIAL_STATS: PlayerStats = {
	xp: 0,
	streakDays: 0,
	lastPlayedDate: "",
};

export interface LessonOutcome {
	readonly lessonId: string;
	readonly unitId: string;
	readonly correct: number;
	readonly total: number;
	readonly mistakes: number;
	readonly xpEarned: number;
	readonly completedAt: number;
}
