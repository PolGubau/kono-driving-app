import type { LessonStatus } from "@/application/courseSelectors";
import type { UnitColor, UnitIcon } from "@/domain/course";
import { UNIT_ICON } from "@/presentation/icons/unitIcons";
import { motion } from "framer-motion";
import { Check, Flag, Lock } from "lucide-react";
import { type CSSProperties, Children, type ReactNode, useEffect, useRef } from "react";
import { Link } from "react-router";

const colorMap: Record<UnitColor, { bg: string; ring: string; text: string }> = {
	orange: { bg: "bg-unit-orange", ring: "ring-orange-200", text: "text-orange-700" },
	blue: { bg: "bg-unit-blue", ring: "ring-blue-200", text: "text-blue-700" },
	green: { bg: "bg-unit-green", ring: "ring-green-200", text: "text-green-700" },
	red: { bg: "bg-unit-red", ring: "ring-red-200", text: "text-red-700" },
	purple: { bg: "bg-unit-purple", ring: "ring-purple-200", text: "text-purple-700" },
};

interface LessonNodeProps {
	color: UnitColor;
	status: LessonStatus;
	disabled?: boolean;
	lessonNumber: number;
}

const LIGHT_OFF = "bg-paper/15";

export function LessonNode({
	color,
	status,
	disabled: forceDisabled,
	lessonNumber,
}: LessonNodeProps) {
	const c = colorMap[color];
	const locked = status.status === "locked";
	const completed = status.status === "completed";
	const isCurrent = status.status === "current";
	const isAvailable = status.status === "available";
	const disabled = locked || forceDisabled === true;
	const showStart = isCurrent && !forceDisabled;

	const head = (
		<motion.div
			whileTap={disabled ? undefined : { scale: 0.94 }}
			whileHover={disabled ? undefined : { y: -3 }}
			transition={{ type: "spring", stiffness: 380, damping: 26 }}
			className={[
				"no-tap-highlight relative grid h-14 w-11 place-items-center rounded-lg bg-ink-soft shadow-pop select-none",
				showStart ? `ring-4 ${c.ring}` : "",
				completed ? "ring-2 ring-success/40" : "",
			].join(" ")}
		>
			{completed ? (
				<Check aria-hidden size={26} strokeWidth={3.5} className="text-success" />
			) : locked ? (
				<Lock aria-hidden size={18} strokeWidth={2.75} className="text-paper/70" />
			) : (
				<div aria-hidden className="flex flex-col items-center gap-1">
					<span
						className={`h-2.5 w-2.5 rounded-full ${locked ? "bg-danger shadow-[0_0_6px_rgba(239,68,68,0.7)]" : LIGHT_OFF}`}
					/>
					<span
						className={`h-2.5 w-2.5 rounded-full ${isAvailable || (isCurrent && forceDisabled) ? "bg-streak shadow-[0_0_6px_rgba(251,146,60,0.7)]" : LIGHT_OFF}`}
					/>
					<span
						className={`h-2.5 w-2.5 rounded-full ${showStart ? "bg-success shadow-[0_0_8px_rgba(34,197,94,0.85)]" : LIGHT_OFF}`}
					/>
				</div>
			)}
			<span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-paper px-1 text-[10px] font-black text-ink shadow-pop ring-1 ring-line">
				{lessonNumber}
			</span>
		</motion.div>
	);

	const inner = (
		<div className="relative flex flex-col items-center">
			{head}
			<span aria-hidden className="h-7 w-1.5 bg-ink-soft" />
			<span aria-hidden className="-mt-px h-1.5 w-6 rounded-sm bg-ink-soft shadow-pop" />
			{showStart && (
				<motion.span
					aria-hidden
					initial={{ opacity: 0, y: -2 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.15 }}
					className="mt-1 whitespace-nowrap rounded-full bg-paper px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-ink shadow-pop ring-1 ring-line"
				>
					Empieza
				</motion.span>
			)}
		</div>
	);

	if (disabled) {
		return <div aria-disabled>{inner}</div>;
	}

	return (
		<Link
			to={`/lesson/${status.lesson.unitId}/${status.lesson.index}`}
			className="block no-tap-highlight"
			aria-label={`Lección ${status.lesson.index + 1}`}
		>
			{inner}
		</Link>
	);
}

const ROAD = {
	width: 260,
	center: 130,
	amplitude: 26,
	stopSpacing: 140,
	pad: 50,
	asphalt: 64,
	shoulder: 70,
	sideOffset: 88,
} as const;

function roadCurveX(i: number): number {
	return ROAD.center + ROAD.amplitude * Math.sin((i * Math.PI) / 2);
}

function roadStopY(i: number): number {
	return ROAD.pad + i * ROAD.stopSpacing;
}

function trafficLightX(i: number): number {
	return i % 2 === 0 ? ROAD.center - ROAD.sideOffset : ROAD.center + ROAD.sideOffset;
}

function buildRoadPath(count: number): string {
	if (count <= 0) return "";
	let d = `M ${roadCurveX(0)} ${roadStopY(0)}`;
	for (let i = 1; i < count; i++) {
		const px = roadCurveX(i - 1);
		const py = roadStopY(i - 1);
		const cx = roadCurveX(i);
		const cy = roadStopY(i);
		const midY = (py + cy) / 2;
		d += ` C ${px} ${midY}, ${cx} ${midY}, ${cx} ${cy}`;
	}
	return d;
}

function roadTangentDeg(i: number, count: number): number {
	const prev = Math.max(0, i - 1);
	const next = Math.min(count - 1, i + 1);
	const dx = roadCurveX(next) - roadCurveX(prev);
	const dy = roadStopY(next) - roadStopY(prev);
	return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

function TopDownCar() {
	return (
		<svg
			width={30}
			height={46}
			viewBox="0 0 26 40"
			aria-hidden
			className="block drop-shadow-md"
		>
			<title>Coche</title>
			<ellipse cx={13} cy={38} rx={11} ry={2} fill="#000" opacity={0.22} />
			<rect x={0} y={8} width={4} height={7} rx={1.25} fill="#1f1d1a" />
			<rect x={22} y={8} width={4} height={7} rx={1.25} fill="#1f1d1a" />
			<rect x={0} y={24} width={4} height={7} rx={1.25} fill="#1f1d1a" />
			<rect x={22} y={24} width={4} height={7} rx={1.25} fill="#1f1d1a" />
			<rect
				x={2}
				y={1.5}
				width={22}
				height={34}
				rx={6}
				fill="var(--color-brand)"
				stroke="#1f1d1a"
				strokeWidth={1.25}
			/>
			<path d="M5 9 Q13 7 21 9 L19.5 17 L6.5 17 Z" fill="#1f1d1a" opacity={0.72} />
			<rect x={6.5} y={17} width={13} height={8.5} rx={1.5} fill="#d44a0f" opacity={0.55} />
			<path d="M6.5 25.5 L19.5 25.5 L21 32 Q13 33.5 5 32 Z" fill="#1f1d1a" opacity={0.55} />
			<rect x={4} y={2.5} width={3.2} height={1.8} rx={0.8} fill="#fef3c7" />
			<rect x={18.8} y={2.5} width={3.2} height={1.8} rx={0.8} fill="#fef3c7" />
			<rect x={4} y={33} width={3.2} height={1.5} rx={0.7} fill="#ef4444" />
			<rect x={18.8} y={33} width={3.2} height={1.5} rx={0.7} fill="#ef4444" />
		</svg>
	);
}

export interface RoadCarAnimation {
	readonly fromIndex: number;
	readonly toIndex: number;
	readonly durationMs?: number;
	readonly onDone?: () => void;
}

interface RoadSegmentProps {
	readonly children: ReactNode;
	readonly currentIndex?: number;
	readonly carAnimation?: RoadCarAnimation | null;
}

export function RoadSegment({ children, currentIndex, carAnimation }: RoadSegmentProps) {
	const items = Children.toArray(children);
	const count = items.length;
	const height = ROAD.pad * 2 + Math.max(0, count - 1) * ROAD.stopSpacing;
	const d = count > 0 ? buildRoadPath(count) : "";
	const denom = Math.max(1, count - 1);

	const isValidAnim =
		carAnimation != null &&
		count > 1 &&
		carAnimation.fromIndex >= 0 &&
		carAnimation.fromIndex < count &&
		carAnimation.toIndex >= 0 &&
		carAnimation.toIndex < count &&
		carAnimation.fromIndex !== carAnimation.toIndex;
	const animFromPct = isValidAnim ? (carAnimation.fromIndex / denom) * 100 : 0;
	const animToPct = isValidAnim ? (carAnimation.toIndex / denom) * 100 : 0;
	const animDuration = isValidAnim ? (carAnimation.durationMs ?? 1100) : 0;
	const onDoneRef = useRef<(() => void) | undefined>(undefined);
	useEffect(() => {
		onDoneRef.current = isValidAnim ? carAnimation.onDone : undefined;
	});

	const carRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!isValidAnim || !carRef.current) return;
		const el = carRef.current;
		const a = el.animate(
			[{ offsetDistance: `${animFromPct}%` }, { offsetDistance: `${animToPct}%` }],
			{
				duration: animDuration,
				easing: "cubic-bezier(0.45, 0, 0.55, 1)",
				fill: "forwards",
			},
		);
		const handleFinish = () => onDoneRef.current?.();
		a.addEventListener("finish", handleFinish);
		return () => {
			a.removeEventListener("finish", handleFinish);
			try {
				a.cancel();
			} catch {
				/* noop */
			}
		};
	}, [isValidAnim, animFromPct, animToPct, animDuration]);

	if (count === 0) return null;

	const hasStaticCar =
		!isValidAnim &&
		currentIndex !== undefined &&
		currentIndex >= 0 &&
		currentIndex < count;
	const carTilt = hasStaticCar ? roadTangentDeg(currentIndex as number, count) : 0;

	return (
		<div className="relative mx-auto" style={{ width: ROAD.width, height }}>
			<RoadScenery height={height} />
			<svg
				role="presentation"
				viewBox={`0 0 ${ROAD.width} ${height}`}
				width={ROAD.width}
				height={height}
				className="absolute inset-0 overflow-visible"
			>
				<title>Carretera del recorrido</title>
				<path
					d={d}
					fill="none"
					stroke="var(--color-line-strong)"
					strokeWidth={ROAD.shoulder}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<path
					d={d}
					fill="none"
					stroke="var(--color-ink)"
					strokeWidth={ROAD.asphalt}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<path
					d={d}
					fill="none"
					stroke="#fde047"
					strokeWidth={3}
					strokeDasharray="10 12"
					strokeLinecap="butt"
				/>
			</svg>
			{items.map((child, i) => (
				<div
					key={(child as { key?: string }).key ?? i}
					className="absolute -translate-x-1/2 -translate-y-full"
					style={{ left: trafficLightX(i), top: roadStopY(i) + 8 }}
				>
					{child}
				</div>
			))}
			{hasStaticCar && (
				<div
					aria-hidden
					className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
					style={{
						left: roadCurveX(currentIndex as number),
						top: roadStopY(currentIndex as number),
					}}
				>
					<motion.div
						initial={{ opacity: 0, scale: 0.7 }}
						animate={{ opacity: 1, scale: 1, rotate: carTilt }}
						transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.1 }}
					>
						<TopDownCar />
					</motion.div>
				</div>
			)}
			{isValidAnim && (
				<div
					ref={carRef}
					aria-hidden
					className="pointer-events-none absolute z-10"
					style={
						{
							left: 0,
							top: 0,
							offsetPath: `path("${d}")`,
							offsetDistance: `${animFromPct}%`,
							offsetRotate: "auto -90deg",
							offsetAnchor: "50% 50%",
						} as CSSProperties
					}
				>
					<TopDownCar />
				</div>
			)}
		</div>
	);
}

const SCENERY_TREES = [
	{ id: "tree-a", x: 14, y: 0.18, scale: 1 },
	{ id: "tree-b", x: ROAD.width - 18, y: 0.42, scale: 0.85 },
	{ id: "tree-c", x: 18, y: 0.74, scale: 0.95 },
] as const;

const SCENERY_CONES = [
	{ id: "cone-a", x: ROAD.width - 28, y: 0.25 },
	{ id: "cone-b", x: 28, y: 0.55 },
	{ id: "cone-c", x: ROAD.width - 22, y: 0.86 },
] as const;

function RoadScenery({ height }: { height: number }) {
	return (
		<svg
			role="presentation"
			viewBox={`0 0 ${ROAD.width} ${height}`}
			width={ROAD.width}
			height={height}
			className="pointer-events-none absolute inset-0"
		>
			<title>Decoración de la carretera</title>
			{SCENERY_TREES.map((t) => (
				<g key={t.id} transform={`translate(${t.x} ${t.y * height}) scale(${t.scale})`}>
					<rect x={-2} y={6} width={4} height={8} rx={1} fill="#6b4f2c" />
					<polygon points="0,-18 -10,8 10,8" fill="#3f7a3f" />
					<polygon points="0,-8 -8,10 8,10" fill="#4f9352" />
				</g>
			))}
			{SCENERY_CONES.map((co) => (
				<g key={co.id} transform={`translate(${co.x} ${co.y * height})`}>
					<polygon points="0,-9 -6,6 6,6" fill="#ff6b2c" stroke="#1f1d1a" strokeWidth={0.75} />
					<rect x={-3} y={-2} width={6} height={1.5} fill="#fafaf7" />
					<rect x={-7} y={6} width={14} height={2} rx={0.8} fill="#1f1d1a" />
				</g>
			))}
		</svg>
	);
}

export function RoadFinish({ label = "META" }: { label?: string }) {
	return (
		<div className="mx-auto flex w-22 flex-col items-center">
			<div
				aria-hidden
				className="h-9 w-full rounded-t-xl ring-2 ring-ink"
				style={{
					backgroundImage:
						"repeating-conic-gradient(#1f1d1a 0% 25%, #fafaf7 0% 50%)",
					backgroundSize: "18px 18px",
				}}
			/>
			<div className="mt-1 flex items-center gap-1.5">
				<Flag aria-hidden size={16} strokeWidth={2.75} className="text-ink" />
				<span className="text-xs font-black tracking-widest text-ink">{label}</span>
			</div>
		</div>
	);
}

interface UnitBannerProps {
	color: UnitColor;
	icon: UnitIcon;
	name: string;
	subtitle: string;
	progress: string;
}

export function UnitBanner({ color, icon, name, subtitle, progress }: UnitBannerProps) {
	const c = colorMap[color];
	const Icon = UNIT_ICON[icon];
	return (
		<div className={`flex items-center gap-3 rounded-2xl ${c.bg} p-4 text-white shadow-pop`}>
			<div className="grid h-12 w-12 place-items-center rounded-xl bg-white/20">
				<Icon aria-hidden size={26} strokeWidth={2.25} />
			</div>
			<div className="flex-1">
				<p className="text-xs uppercase tracking-widest opacity-80">Unidad</p>
				<h2 className="text-lg font-black leading-tight">{name}</h2>
				<p className="text-xs opacity-90">{subtitle}</p>
			</div>
			<div className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{progress}</div>
		</div>
	);
}

interface UnitChipProps {
	color: UnitColor;
	icon: UnitIcon;
	name: string;
}

export function UnitChip({ color, icon, name }: UnitChipProps) {
	const c = colorMap[color];
	const Icon = UNIT_ICON[icon];
	return (
		<div
			className={`inline-flex items-center gap-2 rounded-full ${c.bg} px-3 py-1.5 text-white shadow-pop`}
		>
			<Icon aria-hidden size={16} strokeWidth={2.5} />
			<span className="text-sm font-black leading-none">{name}</span>
		</div>
	);
}
