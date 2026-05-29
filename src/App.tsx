import { Router } from "@/presentation/Router";
import { BootGate } from "@/presentation/components/BootGate";

export default function App() {
  return (
    <BootGate>
      <Router />
    </BootGate>
  );
}
