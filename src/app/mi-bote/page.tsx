import type { Metadata } from "next";
import { MiBoteView } from "@/components/mi-bote/mi-bote-view";

export const metadata: Metadata = {
  title: "Mi Bote",
};

export default function MiBotePage() {
  return <MiBoteView />;
}
