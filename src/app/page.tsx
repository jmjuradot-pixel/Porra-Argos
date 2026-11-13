import type { Metadata } from "next";
import { JornadaView } from "@/components/jornada/jornada-view";

export const metadata: Metadata = {
  title: "Jornada",
};

export default function HomePage() {
  return <JornadaView />;
}
