import { XP_PERFECT_BONUS, XP_PER_CORRECT } from "@/application/scoring";
import { Button } from "@/presentation/components/Button";
import { Mascot } from "@/presentation/components/Mascot";
import { motion } from "framer-motion";
import { type LucideIcon, Target, Trophy, Zap } from "lucide-react";
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router";

interface ResultState {
	correct: number;
	total: number;
	mistakes: number;
}

type Tone = "success" | "brand" | "xp";

const CONFETTI_COLORS = [
	"var(--color-brand)",
	"var(--color-success)",
	"var(--color-xp)",
	"var(--color-streak)",
	"var(--color-gem)",
];

export function ResultScreen() {
	const navigate = useNavigate();
	const location = useLocation();
	const state = (location.state ?? { correct: 0, total: 0, mistakes: 0 }) as ResultState;

	const perfect = state.mistakes === 0 && state.total > 0;
	const xp = state.correct * XP_PER_CORRECT + (perfect ? XP_PERFECT_BONUS : 0);
	const accuracy = state.total === 0 ? 0 : Math.round((state.correct / state.total) * 100);

	return (
		<div className="relative flex w-full flex-1 flex-col overflow-hidden">
			<Confetti />
			<div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-between gap-6 px-6 pb-10 pt-10 text-center">
				<motion.div
					initial={{ y: -16, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ delay: 0.05 }}
					className="w-full"
				>
					<h1 className="text-3xl font-black tracking-tight text-brand">
						{perfect ? "¡Lección perfecta!" : "¡Lección completada!"}
					</h1>
					<p className="mt-1 text-ink-soft">
						{perfect
							? "Cero fallos. Coni está orgullosa."
							: "Buen trabajo. Cada error suma."}
					</p>
				</motion.div>

				<motion.div
					initial={{ scale: 0.6, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
				>
					<Mascot size={160} animated />
				</motion.div>

				<motion.div
					initial={{ y: 20, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ delay: 0.25 }}
					className="grid w-full grid-cols-3 gap-3"
				>
					<Stat label="XP ganado" value={`+${xp}`} Icon={Zap} tone="xp" />
					<Stat
						label="Aciertos"
						value={`${state.correct}/${state.total}`}
						Icon={Trophy}
						tone="success"
					/>
					<Stat label="Precisión" value={`${accuracy}%`} Icon={Target} tone="brand" />
				</motion.div>

				<motion.div
					initial={{ y: 20, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ delay: 0.35 }}
					className="w-full"
				>
					<Button fullWidth variant="primary" onClick={() => navigate("/", { replace: true })}>
						Continuar
					</Button>
				</motion.div>
			</div>
		</div>
	);
}

function Stat({
	label,
	value,
	Icon,
	tone,
}: {
	label: string;
	value: string;
	Icon: LucideIcon;
	tone: Tone;
}) {
	const styles: Record<Tone, { card: string; head: string }> = {
		success: { card: "border-success/40 bg-success-soft", head: "bg-success text-white" },
		brand: { card: "border-brand/40 bg-brand-soft", head: "bg-brand text-white" },
		xp: { card: "border-xp/40 bg-xp-soft", head: "bg-xp text-white" },
	};
	const s = styles[tone];
	return (
		<div className={`overflow-hidden rounded-2xl border-2 ${s.card}`}>
			<div
				className={`flex items-center justify-center gap-1 px-2 py-1 text-[10px] font-black uppercase tracking-widest ${s.head}`}
			>
				<Icon aria-hidden size={12} strokeWidth={3} />
				{label}
			</div>
			<div className="px-2 py-3 text-2xl font-black tabular-nums text-ink">{value}</div>
		</div>
	);
}

function Confetti({ count = 32 }: { count?: number }) {
	const pieces = useMemo(
		() =>
			Array.from({ length: count }, (_, i) => ({
				id: i,
				left: Math.random() * 100,
				delay: Math.random() * 0.6,
				duration: 2 + Math.random() * 1.4,
				rotate: (Math.random() - 0.5) * 720,
				size: 6 + Math.random() * 6,
				color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
			})),
		[count],
	);
	return (
		<div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
			{pieces.map((p) => (
				<motion.span
					key={p.id}
					initial={{ y: -40, opacity: 0, rotate: 0 }}
					animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: p.rotate }}
					transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
					style={{
						position: "absolute",
						left: `${p.left}%`,
						width: p.size,
						height: p.size * 0.4,
						background: p.color,
						borderRadius: 2,
					}}
				/>
			))}
		</div>
	);
}
