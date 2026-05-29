import type { LessonRun } from "@/application/lessonRuntime";
import { LessonRunner } from "@/presentation/components/LessonRunner";
import { useGameStore } from "@/state/gameStore";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

const LESSON_MISTAKE_LIMIT = 5;

export function LessonScreen() {
	const { unitId = "", lessonIndex = "0" } = useParams();
	const navigate = useNavigate();
	const loadLessonRun = useGameStore((s) => s.loadLessonRun);
	const completeLesson = useGameStore((s) => s.completeLesson);
	const resetUnit = useGameStore((s) => s.resetUnit);

	const [run, setRun] = useState<LessonRun | null>(null);

	useEffect(() => {
		let cancelled = false;
		void loadLessonRun(unitId, Number(lessonIndex)).then((r) => {
			if (!cancelled) setRun(r);
		});
		return () => {
			cancelled = true;
		};
	}, [unitId, lessonIndex, loadLessonRun]);

	if (!run || run.questions.length === 0) {
		return <div className="grid place-items-center p-10 text-ink-soft">Cargando…</div>;
	}

	return (
		<LessonRunner
			run={run}
			heartLimit={LESSON_MISTAKE_LIMIT}
			gameOverTitle="Unidad reiniciada"
			gameOverDescription="Has fallado 5 preguntas. El progreso de esta unidad vuelve a empezar."
			gameOverCtaLabel="Volver a la categoría"
			onExit={() => navigate("/")}
			onFinish={async (result) => {
				await completeLesson({
					lessonId: run.lessonId,
					unitId: run.unitId,
					correct: result.correct,
					total: result.total,
					mistakes: result.mistakes,
				});
				navigate(`/result/${unitId}/${lessonIndex}`, {
					state: result,
					replace: true,
				});
			}}
			onGameOver={() => void resetUnit(run.unitId)}
			onGameOverExit={() =>
				navigate("/", { state: { scrollToUnit: unitId }, replace: true })
			}
		/>
	);
}
