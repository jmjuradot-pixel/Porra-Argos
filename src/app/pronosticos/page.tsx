import type { Metadata } from "next";
import { PronosticosView } from "@/components/pronosticos/pronosticos-view";

export const metadata: Metadata = {
  title: "Pronósticos",
};

export default function PronosticosPage() {
  return <PronosticosView />;
}
