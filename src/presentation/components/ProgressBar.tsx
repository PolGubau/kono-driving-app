import { motion } from "framer-motion";

interface ProgressBarProps {
	value: number; // 0..1
	tone?: "brand" | "success";
}

export function ProgressBar({ value, tone = "brand" }: ProgressBarProps) {
	const pct = Math.max(0, Math.min(1, value)) * 100;
	const fill = tone === "success" ? "bg-success" : "bg-brand";
	return (
		<div className="h-3 w-full rounded-full bg-paper-soft border border-line overflow-hidden">
			<motion.div
				className={`h-full rounded-full ${fill}`}
				initial={false}
				animate={{ width: `${pct}%` }}
				transition={{ type: "spring", stiffness: 180, damping: 24 }}
			/>
		</div>
	);
}
