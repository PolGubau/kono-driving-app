// Free-practice screen: pick scope (all units or a single unit) and length,
// then run a `LessonRunner` with no heart limit. The result is shown inline
// and discarded — `completeLesson`/`saveStats` are never called.

import type { LessonRun } from "@/application/lessonRuntime";
import {
	PRACTICE_SIZES,
	type PracticeSize,
} from "@/application/practiceRuntime";
import { Button } from "@/presentation/components/Button";
import { type LessonResult, LessonRunner } from "@/presentation/components/LessonRunner";
import { Mascot } from "@/presentation/components/Mascot";
import { useGameStore } from "@/state/gameStore";
import { motion } from "framer-motion";
import { Target, Trophy, Zap } from "lucide-react";
import { useState } from "react";

type Phase =
	| { kind: "setup" }
	| { kind: "running"; run: LessonRun }
	| { kind: "summary"; result: LessonResult };

const ALL = "all" as const;
type Scope = typeof ALL | string;

export function PracticeScreen() {
	const units = useGameStore((s) => s.units);
	const loadPracticeRun = useGameStore((s) => s.loadPracticeRun);

	const [scope, setScope] = useState<Scope>(ALL);
	const [size, setSize] = useState<PracticeSize>(10);
	const [phase, setPhase] = useState<Phase>({ kind: "setup" });
	const [loading, setLoading] = useState(false);

	const start = async () => {
		setLoading(true);
		const run = await loadPracticeRun(scope === ALL ? null : scope, size);
		setLoading(false);
		if (run && run.questions.length > 0) setPhase({ kind: "running", run });
	};

	if (phase.kind === "running") {
		return (
			<LessonRunner
				run={phase.run}
				continueLabel="Siguiente"
				finishLabel="Ver resultado"
				onExit={() => setPhase({ kind: "setup" })}
				onFinish={(result) => setPhase({ kind: "summary", result })}
			/>
		);
	}

	if (phase.kind === "summary") {
		return (
			<PracticeSummary
				result={phase.result}
				onRepeat={start}
				onBack={() => setPhase({ kind: "setup" })}
			/>
		);
	}

	return (
		<div className="mx-auto w-full max-w-xl px-4 pb-24 pt-4">
			<header className="flex items-center gap-4 rounded-2xl bg-brand-soft p-4">
				<Mascot size={64} animated />
				<div className="flex-1">
					<p className="text-xs font-bold uppercase tracking-widest text-ink-soft">
						🧪 Test libre
					</p>
					<h1 className="text-xl font-black text-ink">Practica sin presión</h1>
					<p className="text-xs text-ink-soft">
						No gasta vidas ni afecta tu progreso de la carretera.
					</p>
				</div>
			</header>

			<section className="mt-6">
				<h2 className="mb-2 text-sm font-black uppercase tracking-widest text-ink-soft">
					Categoría
				</h2>
				<div className="grid grid-cols-2 gap-2">
					<OptionPill active={scope === ALL} onClick={() => setScope(ALL)} label="Todas" />
					{units.map((u) => (
						<OptionPill
							key={u.id}
							active={scope === u.id}
							onClick={() => setScope(u.id)}
							label={u.name}
						/>
					))}
				</div>
			</section>

			<section className="mt-6">
				<h2 className="mb-2 text-sm font-black uppercase tracking-widest text-ink-soft">
					Preguntas
				</h2>
				<div className="grid grid-cols-3 gap-2">
					{PRACTICE_SIZES.map((n) => (
						<OptionPill
							key={n}
							active={size === n}
							onClick={() => setSize(n)}
							label={`${n}`}
						/>
					))}
				</div>
			</section>

			<div className="mt-8">
				<Button fullWidth onClick={start} disabled={loading}>
					{loading ? "Preparando…" : "Empezar test"}
				</Button>
			</div>
		</div>
	);
}

function OptionPill({
	active,
	onClick,
	label,
}: {
	active: boolean;
	onClick: () => void;
	label: string;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={[
				"no-tap-highlight rounded-2xl border-2 px-4 py-3 text-sm font-bold transition",
				active
					? "border-brand bg-brand-soft text-ink"
					: "border-line-strong bg-paper text-ink hover:bg-paper-soft",
			].join(" ")}
		>
			{label}
		</button>
	);
}

function PracticeSummary({
	result,
	onRepeat,
	onBack,
}: {
	result: LessonResult;
	onRepeat: () => void;
	onBack: () => void;
}) {
	const accuracy =
		result.total === 0 ? 0 : Math.round((result.correct / result.total) * 100);
	const perfect = result.mistakes === 0 && result.total > 0;
	return (
		<div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center px-6 pb-10 pt-10 text-center">
			<motion.div
				initial={{ y: -12, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				className="w-full"
			>
				<h1 className="text-3xl font-black tracking-tight text-brand">
					{perfect ? "¡Sin fallos!" : "Test completado"}
				</h1>
				<p className="mt-1 text-ink-soft">Modo libre · no afecta tu progreso.</p>
			</motion.div>

			<motion.div
				initial={{ scale: 0.7, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
				className="my-6"
			>
				<Mascot size={140} animated />
			</motion.div>

			<div className="grid w-full grid-cols-3 gap-3">
				<SummaryStat label="Aciertos" value={`${result.correct}/${result.total}`} Icon={Trophy} />
				<SummaryStat label="Fallos" value={`${result.mistakes}`} Icon={Zap} />
				<SummaryStat label="Precisión" value={`${accuracy}%`} Icon={Target} />
			</div>

			<div className="mt-8 flex w-full gap-3">
				<Button fullWidth variant="ghost" onClick={onBack}>
					Cambiar
				</Button>
				<Button fullWidth onClick={onRepeat}>
					Repetir
				</Button>
			</div>
		</div>
	);
}

function SummaryStat({
	label,
	value,
	Icon,
}: {
	label: string;
	value: string;
	Icon: typeof Trophy;
}) {
	return (
		<div className="overflow-hidden rounded-2xl border-2 border-line bg-paper">
			<div className="flex items-center justify-center gap-1 bg-paper-soft px-2 py-1 text-[10px] font-black uppercase tracking-widest text-ink-soft">
				<Icon aria-hidden size={12} strokeWidth={3} />
				{label}
			</div>
			<div className="px-2 py-3 text-2xl font-black tabular-nums text-ink">{value}</div>
		</div>
	);
}
