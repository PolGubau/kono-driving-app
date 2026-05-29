import { Button } from "@/presentation/components/Button";
import { Mascot } from "@/presentation/components/Mascot";
import { useGameStore } from "@/state/gameStore";
import { Flame, type LucideIcon, Zap } from "lucide-react";

export function ProfileScreen() {
	const stats = useGameStore((s) => s.stats);
	const units = useGameStore((s) => s.units);
	const progress = useGameStore((s) => s.progress);
	const reset = useGameStore((s) => s.reset);

	const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
	const completed = progress.filter((p) => p.completedAt > 0).length;
	const pct = totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100);

	return (
		<div className="mx-auto w-full max-w-xl px-4 pb-24 pt-4">
			<div className="flex flex-col items-center rounded-2xl bg-brand-soft p-6 text-center">
				<Mascot size={120} animated />
				<h1 className="mt-2 text-2xl font-black text-ink">Tu progreso</h1>
				<p className="text-sm text-ink-soft">
					{completed}/{totalLessons} lecciones · {pct}%
				</p>
			</div>

			<dl className="mt-6 grid grid-cols-2 gap-3 text-center">
				<Card label="XP" value={stats.xp} Icon={Zap} tone="text-blue-600" />
				<Card label="Racha" value={`${stats.streakDays}d`} Icon={Flame} tone="text-orange-600" />
			</dl>

			<section className="mt-8 rounded-2xl border border-line bg-paper p-4">
				<h2 className="text-sm font-black uppercase tracking-widest text-ink-soft">
					Ajustes
				</h2>
				<p className="mt-2 text-sm text-ink-soft">
					Borra todo tu progreso y vuelve a empezar.
				</p>
				<div className="mt-3">
					<Button
						variant="ghost"
						onClick={() => {
							if (confirm("¿Seguro que quieres reiniciar tu progreso?")) reset();
						}}
					>
						Reiniciar progreso
					</Button>
				</div>
			</section>
		</div>
	);
}

function Card({
	label,
	value,
	Icon,
	tone,
}: {
	label: string;
	value: string | number;
	Icon: LucideIcon;
	tone: string;
}) {
	return (
		<div className="rounded-2xl border border-line bg-paper p-3">
			<div className={`flex justify-center ${tone}`}>
				<Icon aria-hidden size={22} strokeWidth={2.25} />
			</div>
			<div className="mt-1 text-lg font-black tabular-nums text-ink">{value}</div>
			<div className="text-[10px] uppercase tracking-widest text-ink-soft">{label}</div>
		</div>
	);
}
