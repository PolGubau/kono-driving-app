// IndexedDB schema for Kono.
// Single DB, versioned via Dexie's `version()` so future migrations are trivial.

import type { Question, Unit } from "@/domain/course";
import type { LessonProgress, PlayerStats } from "@/domain/progress";
import Dexie, { type Table } from "dexie";

interface MetaRow {
	key: string;
	value: unknown;
}

export class KonoDB extends Dexie {
	units!: Table<Unit, string>;
	questions!: Table<Question, string>;
	lessonProgress!: Table<LessonProgress, string>;
	stats!: Table<PlayerStats & { id: "me" }, "me">;
	meta!: Table<MetaRow, string>;

	constructor() {
		super("kono");
		this.version(1).stores({
			units: "id, order",
			questions: "id, unitId, topic",
			lessonProgress: "lessonId, unitId, completedAt",
			stats: "id",
			meta: "key",
		});
		// v2: introduce timestamps (`updatedAt`, `heartsUpdatedAt`). Fields are
		// not indexed, but we run a migration to backfill defaults so reads can
		// rely on them without optional handling everywhere downstream.
		this.version(2)
			.stores({
				units: "id, order",
				questions: "id, unitId, topic",
				lessonProgress: "lessonId, unitId, completedAt, updatedAt",
				stats: "id",
				meta: "key",
			})
			.upgrade(async (tx) => {
				await tx
					.table("lessonProgress")
					.toCollection()
					.modify((row: { completedAt?: number; updatedAt?: number }) => {
						if (row.updatedAt == null) {
							row.updatedAt = row.completedAt ?? 0;
						}
					});
				await tx
					.table("stats")
					.toCollection()
					.modify(
						(row: {
							hearts?: number;
							maxHearts?: number;
							heartsUpdatedAt?: number;
						}) => {
							if (row.heartsUpdatedAt == null) {
								const hearts = row.hearts ?? 0;
								const maxHearts = row.maxHearts ?? 5;
								row.heartsUpdatedAt = hearts >= maxHearts ? 0 : Date.now();
							}
						},
					);
			});
	}
}

export const db = new KonoDB();
