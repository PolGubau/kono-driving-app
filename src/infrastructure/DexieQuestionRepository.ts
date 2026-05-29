import type { Course, Question, Unit } from "@/domain/course";
import type { QuestionRepository } from "@/domain/ports";
import { db } from "./db";

const SEED_KEY = "course:permiso-b:version";

export class DexieQuestionRepository implements QuestionRepository {
	async hasSeed(): Promise<boolean> {
		const row = await db.meta.get(SEED_KEY);
		return row != null;
	}

	async seed(course: Course): Promise<void> {
		await db.transaction("rw", db.units, db.questions, db.meta, async () => {
			await db.units.clear();
			await db.questions.clear();
			await db.units.bulkPut(course.units as Unit[]);
			await db.questions.bulkPut(course.questions as Question[]);
			await db.meta.put({ key: SEED_KEY, value: course.version });
		});
	}

	async getCourse(): Promise<{ units: readonly Unit[]; questions: readonly Question[] }> {
		const [units, questions] = await Promise.all([
			db.units.orderBy("order").toArray(),
			db.questions.toArray(),
		]);
		return { units, questions };
	}

	async getQuestionsByUnit(unitId: string): Promise<readonly Question[]> {
		return db.questions.where("unitId").equals(unitId).toArray();
	}

	async getQuestionsByIds(ids: readonly string[]): Promise<readonly Question[]> {
		const rows = await db.questions.bulkGet([...ids]);
		return rows.filter((q): q is Question => q != null);
	}
}
