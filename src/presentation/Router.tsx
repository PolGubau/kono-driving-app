import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./Layout";
import { Mascot } from "./components/Mascot";

const HomeScreen = lazy(() =>
	import("./screens/HomeScreen").then((m) => ({ default: m.HomeScreen })),
);
const LessonScreen = lazy(() =>
	import("./screens/LessonScreen").then((m) => ({ default: m.LessonScreen })),
);
const ProfileScreen = lazy(() =>
	import("./screens/ProfileScreen").then((m) => ({ default: m.ProfileScreen })),
);
const PracticeScreen = lazy(() =>
	import("./screens/PracticeScreen").then((m) => ({ default: m.PracticeScreen })),
);
const ResultScreen = lazy(() =>
	import("./screens/ResultScreen").then((m) => ({ default: m.ResultScreen })),
);

function RouteFallback() {
	return (
		<div className="grid flex-1 place-items-center p-10">
			<Mascot size={72} animated />
		</div>
	);
}

export function Router() {
	return (
		<BrowserRouter>
			<Suspense fallback={<RouteFallback />}>
				<Routes>
					<Route element={<Layout />}>
						<Route path="/" element={<HomeScreen />} />
						<Route path="/practice" element={<PracticeScreen />} />
						<Route path="/profile" element={<ProfileScreen />} />
					</Route>
					<Route path="/lesson/:unitId/:lessonIndex" element={<LessonScreen />} />
					<Route path="/result/:unitId/:lessonIndex" element={<ResultScreen />} />
				</Routes>
			</Suspense>
		</BrowserRouter>
	);
}
