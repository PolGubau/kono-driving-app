import type { ProgressRepository } from "@/domain/ports";
import {
	INITIAL_STATS,
	type LessonProgress,
	type PlayerStats,
} from "@/domain/progress";
import { db } from "./db";

const STATS_ID = "me" as const;

export class DexieProgressRepository implements ProgressRepository {
	async getStats(): Promise<PlayerStats> {
		const row = await db.stats.get(STATS_ID);
		if (!row) {
			const initial = { ...INITIAL_STATS, id: STATS_ID } as PlayerStats & {
				id: "me";
			};
			await db.stats.put(initial);
			return INITIAL_STATS;
		}
		// Pick only known fields; legacy hearts/maxHearts/heartsUpdatedAt are ignored.
		return {
			xp: row.xp ?? INITIAL_STATS.xp,
			streakDays: row.streakDays ?? INITIAL_STATS.streakDays,
			lastPlayedDate: row.lastPlayedDate ?? INITIAL_STATS.lastPlayedDate,
		};
	}

	async saveStats(stats: PlayerStats): Promise<void> {
		await db.stats.put({ ...stats, id: STATS_ID });
	}

	async getAllLessonProgress(): Promise<readonly LessonProgress[]> {
		const rows = await db.lessonProgress.toArray();
		return rows.map((p) => ({
			...p,
			updatedAt: p.updatedAt ?? p.completedAt ?? 0,
		}));
	}

	async upsertLessonProgress(progress: LessonProgress): Promise<void> {
		await db.lessonProgress.put(progress);
	}

	async clearUnitProgress(unitId: string): Promise<void> {
		await db.lessonProgress.where("unitId").equals(unitId).delete();
	}

	async reset(): Promise<void> {
		await db.transaction("rw", db.stats, db.lessonProgress, async () => {
			await db.stats.clear();
			await db.lessonProgress.clear();
		});
	}
}
