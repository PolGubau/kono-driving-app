// Seeds the local IndexedDB from the static course JSON the first time the
// app runs (and again whenever `course.version` changes).

import courseData from "@/assets/course/permiso-b.es.json";
import type { Course } from "@/domain/course";
import type { QuestionRepository } from "@/domain/ports";
import { db } from "./db";

const SEED_KEY = "course:permiso-b:version";
const course = courseData as unknown as Course;

export async function ensureSeed(repo: QuestionRepository): Promise<void> {
	const row = await db.meta.get(SEED_KEY);
	if (row && row.value === course.version) return;
	await repo.seed(course);
}

export function getBundledCourse(): Course {
	return course;
}
