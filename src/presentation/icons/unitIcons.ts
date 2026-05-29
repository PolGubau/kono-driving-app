// Presentation-only mapping from domain unit-icon literals to concrete
// `lucide-react` components. Keeping it here means the domain stays free of
// any rendering concern and the rest of the UI imports a single source of
// truth for course iconography.

import { Car, Route, ShieldCheck, Signpost, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UnitIcon } from "@/domain/course";

export const UNIT_ICON: Record<UnitIcon, LucideIcon> = {
	driver: Car,
	sign: Signpost,
	road: Route,
	shield: ShieldCheck,
	truck: Truck,
};
