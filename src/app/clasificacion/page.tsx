import type { Metadata } from "next";
import { ClasificacionView } from "@/components/clasificacion/clasificacion-view";

export const metadata: Metadata = {
  title: "Clasificación",
};

export default function ClasificacionPage() {
  return <ClasificacionView />;
}
