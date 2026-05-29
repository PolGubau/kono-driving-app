// Reusable in-lesson UI. Pure presentation: it does not read the store and
// does not persist anything. Both the graded lesson flow and the free-practice
// flow drive it through callbacks. Heart limit is optional — when omitted the
// runner never reaches a game-over state (used by practice).

import type { LessonRun } from "@/application/lessonRuntime";
import { evaluateAnswer } from "@/application/scoring";
import { Button } from "@/presentation/components/Button";
import { ProgressBar } from "@/presentation/components/ProgressBar";
import { AnimatePresence, motion } from "framer-motion";
import { HeartCrack, X } from "lucide-react";
import { type ReactNode, useState } from "react";

type Phase = "answering" | "feedback";

export interface LessonResult {
	readonly correct: number;
	readonly total: number;
	readonly mistakes: number;
}

interface LessonRunnerProps {
	readonly run: LessonRun;
	readonly heartLimit?: number;
	readonly continueLabel?: string;
	readonly finishLabel?: string;
	readonly gameOverTitle?: string;
	readonly gameOverDescription?: string;
	readonly gameOverCtaLabel?: string;
	readonly onExit: () => void;
	readonly onFinish: (result: LessonResult) => void;
	readonly onGameOver?: () => void;
	readonly onGameOverExit?: () => void;
}

export function LessonRunner({
	run,
	heartLimit,
	continueLabel = "Continuar",
	finishLabel = "Terminar",
	gameOverTitle = "Sin vidas",
	gameOverDescription = "Has agotado todas tus vidas. El test se ha cerrado.",
	gameOverCtaLabel = "Volver",
	onExit,
	onFinish,
	onGameOver,
	onGameOverExit,
}: LessonRunnerProps) {
	const [index, setIndex] = useState(0);
	const [phase, setPhase] = useState<Phase>("answering");
	const [selected, setSelected] = useState<number | null>(null);
	const [correctCount, setCorrectCount] = useState(0);
	const [mistakes, setMistakes] = useState(0);
	const [gameOver, setGameOver] = useState(false);

	const current = run.questions[index];
	const total = run.questions.length;
	const progress = (index + (phase === "feedback" ? 1 : 0)) / total;
	const isCorrect = selected != null && evaluateAnswer(selected, current.correctIndex).correct;

	const onSelect = (i: number) => {
		if (phase !== "answering") return;
		const result = evaluateAnswer(i, current.correctIndex);
		setSelected(i);
		setPhase("feedback");
		if (result.correct) {
			setCorrectCount((c) => c + 1);
		} else {
			const newMistakes = mistakes + 1;
			setMistakes(newMistakes);
			if (heartLimit != null && newMistakes >= heartLimit) {
				setGameOver(true);
				onGameOver?.();
			}
		}
	};

	const onContinue = () => {
		if (index + 1 < total) {
			setIndex(index + 1);
			setSelected(null);
			setPhase("answering");
			return;
		}
		onFinish({ correct: correctCount, total, mistakes });
	};

	return (
		<div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-6 pt-4">
			<div className="mb-4 flex items-center gap-3">
				<button
					type="button"
					onClick={onExit}
					className="no-tap-highlight grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-paper-soft hover:text-ink"
					aria-label="Salir"
				>
					<X aria-hidden size={20} strokeWidth={2.5} />
				</button>
				<div className="flex-1">
					<ProgressBar value={progress} tone="success" />
				</div>
			</div>

			<motion.div
				key={current.id}
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				className="flex-1"
			>
				<h2 className="mb-4 text-lg font-black leading-snug text-ink">{current.question}</h2>
				<div className="mb-4 overflow-hidden rounded-2xl border border-line bg-paper-soft">
					<img
						src={current.imageUrl}
						alt=""
						loading="eager"
						className="aspect-video w-full object-contain"
					/>
				</div>
				<div className="space-y-2">
					{current.options.map((opt, i) => {
						const isSel = selected === i;
						const showCorrect = phase === "feedback" && i === current.correctIndex;
						const showWrong = phase === "feedback" && isSel && i !== current.correctIndex;
						return (
							<button
								key={opt}
								type="button"
								onClick={() => onSelect(i)}
								disabled={phase === "feedback"}
								className={[
									"no-tap-highlight block w-full rounded-2xl border-2 px-4 py-3 text-left font-bold transition",
									showCorrect
										? "border-success bg-success-soft text-ink"
										: showWrong
											? "border-danger bg-danger-soft text-ink animate-shake"
											: isSel
												? "border-brand bg-brand-soft text-ink"
												: "border-line-strong bg-paper text-ink hover:bg-paper-soft",
								].join(" ")}
							>
								<span className="mr-2 text-ink-soft">{String.fromCharCode(65 + i)}.</span>
								{opt}
							</button>
						);
					})}
				</div>
			</motion.div>

			<AnimatePresence>
				{phase === "feedback" && !gameOver && (
					<FeedbackPanel
						isCorrect={isCorrect}
						correctAnswer={current.options[current.correctIndex]}
						isLast={index + 1 >= total}
						continueLabel={continueLabel}
						finishLabel={finishLabel}
						onContinue={onContinue}
					/>
				)}
				{gameOver && (
					<GameOverPanel
						title={gameOverTitle}
						description={gameOverDescription}
						ctaLabel={gameOverCtaLabel}
						onExit={onGameOverExit ?? onExit}
					/>
				)}
			</AnimatePresence>
		</div>
	);
}

interface FeedbackPanelProps {
	readonly isCorrect: boolean;
	readonly correctAnswer: string;
	readonly isLast: boolean;
	readonly continueLabel: string;
	readonly finishLabel: string;
	readonly onContinue: () => void;
}

function FeedbackPanel({
	isCorrect,
	correctAnswer,
	isLast,
	continueLabel,
	finishLabel,
	onContinue,
}: FeedbackPanelProps): ReactNode {
	return (
		<motion.div
			initial={{ y: 40, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			exit={{ y: 40, opacity: 0 }}
			className={`mt-4 rounded-2xl p-4 ${isCorrect ? "bg-success-soft" : "bg-danger-soft"}`}
		>
			<p className="mb-2 font-black text-ink">{isCorrect ? "¡Correcto!" : "Casi…"}</p>
			<p className="mb-3 text-sm text-ink-soft">
				{isCorrect ? "Sigue así, vas como un Coni." : `Respuesta correcta: ${correctAnswer}`}
			</p>
			<Button fullWidth variant={isCorrect ? "success" : "danger"} onClick={onContinue}>
				{isLast ? finishLabel : continueLabel}
			</Button>
		</motion.div>
	);
}

interface GameOverPanelProps {
	readonly title: string;
	readonly description: string;
	readonly ctaLabel: string;
	readonly onExit: () => void;
}

function GameOverPanel({
	title,
	description,
	ctaLabel,
	onExit,
}: GameOverPanelProps): ReactNode {
	return (
		<motion.div
			key="game-over"
			initial={{ y: 40, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			className="mt-4 rounded-2xl border-2 border-danger bg-danger-soft p-4"
		>
			<p className="mb-1 flex items-center gap-2 font-black text-ink">
				<HeartCrack aria-hidden size={20} strokeWidth={2.25} className="text-danger" />
				{title}
			</p>
			<p className="mb-3 text-sm text-ink-soft">{description}</p>
			<Button fullWidth variant="danger" onClick={onExit}>
				{ctaLabel}
			</Button>
		</motion.div>
	);
}
