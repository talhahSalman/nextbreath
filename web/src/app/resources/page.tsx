import type { Metadata } from "next";
import ResourcesView from "@/components/ResourcesView";

export const metadata: Metadata = { title: "Resources" };

export default function Page() {
  return <div className="pt-16"><ResourcesView /></div>;
}
