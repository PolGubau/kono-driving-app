import {
	Dumbbell,
	GraduationCap,
	type LucideIcon,
	Map as MapIcon,
} from "lucide-react";
import { NavLink, Outlet } from "react-router";
import { HUD } from "./components/HUD";

export function Layout() {
	return (
		<div className="flex flex-1 flex-col">
			<HUD />
			<main className="flex-1">
				<Outlet />
			</main>
			<TabBar />
		</div>
	);
}

function TabBar() {
	return (
		<nav className="sticky bottom-0 z-10 border-t border-line bg-paper/90 backdrop-blur">
			<ul className="mx-auto flex max-w-xl items-stretch">
				<TabLink to="/" label="Aprender" Icon={MapIcon} />
				<TabLink to="/practice" label="Test libre" Icon={Dumbbell} />
				<TabLink to="/profile" label="Perfil" Icon={GraduationCap} />
			</ul>
		</nav>
	);
}

function TabLink({ to, label, Icon }: { to: string; label: string; Icon: LucideIcon }) {
	return (
		<li className="flex-1">
			<NavLink
				to={to}
				end
				className={({ isActive }) =>
					[
						"no-tap-highlight flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] uppercase tracking-widest",
						isActive ? "text-brand" : "text-ink-soft hover:text-ink",
					].join(" ")
				}
			>
				<Icon aria-hidden size={22} strokeWidth={2.25} />
				<span className="font-bold">{label}</span>
			</NavLink>
		</li>
	);
}
