import coniUrl from "@/assets/mascot/coni.svg";

interface MascotProps {
	size?: number;
	className?: string;
	animated?: boolean;
}

export function Mascot({ size = 96, className = "", animated = false }: MascotProps) {
	return (
		<img
			src={coniUrl}
			width={size}
			height={(size * 220) / 200}
			alt="Coni, la mascota de Kono"
			className={`${animated ? "animate-bounce-soft" : ""} ${className}`}
			draggable={false}
		/>
	);
}
