import { useGameStore } from "@/state/gameStore";
import { Flame, type LucideIcon, Zap } from "lucide-react";
import { Link } from "react-router";

function Pill({
	Icon,
	value,
	tone,
	label,
}: {
	Icon: LucideIcon;
	value: string | number;
	tone: string;
	label: string;
}) {
	return (
		<div
			aria-label={label}
			className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold ${tone}`}
		>
			<Icon aria-hidden size={16} strokeWidth={2.5} />
			<span className="tabular-nums">{value}</span>
		</div>
	);
}

export function HUD() {
	const stats = useGameStore((s) => s.stats);
	return (
		<header className="sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-line">
			<div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
				<Link to="/" className="no-tap-highlight inline-flex items-center gap-2">
					<span className="text-lg font-black tracking-tight text-ink">Kono</span>
				</Link>
				<div className="flex items-center gap-2">
					<Pill
						Icon={Flame}
						value={stats.streakDays}
						tone="bg-orange-100 text-orange-700"
						label={`Racha de ${stats.streakDays} días`}
					/>
					<Pill
						Icon={Zap}
						value={stats.xp}
						tone="bg-blue-100 text-blue-700"
						label={`${stats.xp} puntos de experiencia`}
					/>
				</div>
			</div>
		</header>
	);
}
