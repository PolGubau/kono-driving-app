import {
	selectLessonsWithStatus,
	selectUnitsWithProgress,
} from "@/application/courseSelectors";
import { Mascot } from "@/presentation/components/Mascot";
import {
	LessonNode,
	RoadFinish,
	RoadSegment,
	UnitBanner,
	UnitChip,
} from "@/presentation/components/UnitNode";
import { useGameStore } from "@/state/gameStore";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";

export function HomeScreen() {
	const units = useGameStore((s) => s.units);
	const progress = useGameStore((s) => s.progress);
	const stats = useGameStore((s) => s.stats);
	const hydrated = useGameStore((s) => s.hydrated);
	const lastCompletedLessonId = useGameStore((s) => s.lastCompletedLessonId);
	const consumeLastCompleted = useGameStore((s) => s.consumeLastCompleted);

	const views = useMemo(() => selectUnitsWithProgress(units, progress), [units, progress]);
	const reversedViews = useMemo(() => [...views].reverse(), [views]);

	const location = useLocation();
	const scrollToUnit = (location.state as { scrollToUnit?: string } | null)?.scrollToUnit;

	const currentLessonRef = useRef<HTMLDivElement | null>(null);
	const hasScrolled = useRef(false);
	const sectionRefs = useRef(new Map<string, HTMLElement>());
	const sectionRatios = useRef(new Map<string, number>());
	const [activeUnitId, setActiveUnitId] = useState<string | null>(null);

	useEffect(() => {
		if (!hydrated || hasScrolled.current) return;
		if (scrollToUnit) {
			const el = sectionRefs.current.get(scrollToUnit);
			if (el) {
				el.scrollIntoView({ block: "start", behavior: "instant" });
				hasScrolled.current = true;
			}
		} else if (currentLessonRef.current) {
			currentLessonRef.current.scrollIntoView({ block: "center", behavior: "instant" });
			hasScrolled.current = true;
		}
	}, [hydrated, scrollToUnit]);

	useEffect(() => {
		const ratios = sectionRatios.current;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = (entry.target as HTMLElement).dataset.unitId;
					if (id) ratios.set(id, entry.intersectionRatio);
				}
				let best: { id: string; ratio: number } | null = null;
				for (const [id, ratio] of ratios) {
					if (ratio > 0 && (best === null || ratio > best.ratio)) best = { id, ratio };
				}
				setActiveUnitId(best?.id ?? null);
			},
			{ threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
		);
		for (const el of sectionRefs.current.values()) observer.observe(el);
		return () => observer.disconnect();
	}, [reversedViews]);

	const activeUnit = useMemo(
		() => reversedViews.find((v) => v.unit.id === activeUnitId)?.unit ?? null,
		[reversedViews, activeUnitId],
	);

	return (
		<div className="relative mx-auto w-full max-w-xl px-4 pb-24 pt-4">
			<HomeScenery />
			<div className="pointer-events-none sticky top-14 z-5 mb-2 flex justify-center">
				<AnimatePresence mode="wait">
					{activeUnit && (
						<motion.div
							key={activeUnit.id}
							initial={{ opacity: 0, y: -6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -6 }}
							transition={{ duration: 0.2 }}
							className="pointer-events-auto"
						>
							<UnitChip color={activeUnit.color} icon={activeUnit.icon} name={activeUnit.name} />
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			<div className="relative space-y-6">
				<RoadFinish label="META" />
				{reversedViews.map((view) => {
					const lessons = selectLessonsWithStatus(view.unit, progress, view.isUnlocked);
					const reversedLessons = [...lessons].reverse();
					const currentIndex = reversedLessons.findIndex((s) => s.status === "current");
					const completedIdx = lastCompletedLessonId
						? reversedLessons.findIndex((s) => s.lesson.id === lastCompletedLessonId)
						: -1;
					const carAnimation =
						completedIdx >= 0 && currentIndex >= 0 && completedIdx !== currentIndex
							? {
								fromIndex: completedIdx,
								toIndex: currentIndex,
								durationMs: 1200,
								onDone: consumeLastCompleted,
							}
							: null;
					return (
						<motion.section
							key={view.unit.id}
							ref={(el) => {
								if (el) sectionRefs.current.set(view.unit.id, el);
								else sectionRefs.current.delete(view.unit.id);
							}}
							data-unit-id={view.unit.id}
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.3 }}
						>
							<RoadSegment
								currentIndex={currentIndex >= 0 ? currentIndex : undefined}
								carAnimation={carAnimation}
							>
								{reversedLessons.map((status) => {
									const isCurrent = status.status === "current";
									return (
										<div key={status.lesson.id} ref={isCurrent ? currentLessonRef : undefined}>
											<LessonNode
												color={view.unit.color}
												status={status}
												lessonNumber={status.lesson.index + 1}
											/>
										</div>
									);
								})}
							</RoadSegment>
							<div className="mt-6">
								<UnitBanner
									color={view.unit.color}
									icon={view.unit.icon}
									name={view.unit.name}
									subtitle={view.unit.subtitle}
									progress={`${view.completedLessons}/${view.totalLessons}`}
								/>
							</div>
						</motion.section>
					);
				})}
			</div>

			{/* Taller — punto de salida al fondo del circuito */}
			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, delay: 0.1 }}
				className="relative mt-10 flex items-center gap-4 rounded-2xl bg-brand-soft p-4"
			>
				<Mascot size={72} animated />
				<div className="flex-1">
					<p className="text-xs font-bold uppercase tracking-widest text-ink-soft">🏁 Taller</p>
					<h2 className="text-xl font-black text-ink">
						{stats.xp === 0 ? "Empieza tu camino" : "Sigue rodando"}
					</h2>
					<p className="text-xs text-ink-soft">
						Permiso B · {progress.filter((p) => p.completedAt > 0).length} lecciones completadas
					</p>
				</div>
			</motion.div>
		</div>
	);
}

function HomeScenery() {
	return (
		<div
			aria-hidden
			className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl"
			style={{
				backgroundImage:
					"linear-gradient(to bottom, #e6f1ff 0%, #f3f6ec 38%, #eaf2dd 62%, #d9e8c2 100%)",
			}}
		>
			<div
				className="absolute inset-x-0 top-0 h-40 opacity-70"
				style={{
					backgroundImage:
						"radial-gradient(70% 60% at 20% 30%, rgba(255,255,255,0.9), transparent 70%), radial-gradient(60% 55% at 75% 18%, rgba(255,255,255,0.8), transparent 75%)",
				}}
			/>
			<div
				className="absolute inset-x-0 bottom-0 h-1/3 opacity-60"
				style={{
					backgroundImage:
						"repeating-linear-gradient(135deg, rgba(34,197,94,0.07) 0 6px, transparent 6px 14px)",
				}}
			/>
		</div>
	);
}
