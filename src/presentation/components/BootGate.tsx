import { useGameStore } from "@/state/gameStore";
import { type ReactNode, useEffect } from "react";
import { Mascot } from "./Mascot";

interface BootGateProps {
	children: ReactNode;
}

export function BootGate({ children }: BootGateProps) {
	const hydrated = useGameStore((s) => s.hydrated);
	const hydrate = useGameStore((s) => s.hydrate);

	useEffect(() => {
		void hydrate();
	}, [hydrate]);

	if (!hydrated) {
		return (
			<div className="grid flex-1 place-items-center bg-paper">
				<div className="flex flex-col items-center gap-3 text-ink-soft">
					<Mascot size={96} animated />
					<p className="text-sm">Cargando Kono…</p>
				</div>
			</div>
		);
	}

	return <>{children}</>;
}
