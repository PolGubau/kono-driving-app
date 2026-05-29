// Composition root: instantiates adapters once and exposes them through
// the port interfaces. Replace these factories the day we move to Supabase.

import type { ProgressRepository, QuestionRepository } from "@/domain/ports";
import { DexieProgressRepository } from "./DexieProgressRepository";
import { DexieQuestionRepository } from "./DexieQuestionRepository";

export interface Container {
	readonly questions: QuestionRepository;
	readonly progress: ProgressRepository;
}

let instance: Container | null = null;

export function getContainer(): Container {
	if (!instance) {
		instance = {
			questions: new DexieQuestionRepository(),
			progress: new DexieProgressRepository(),
		};
	}
	return instance;
}
