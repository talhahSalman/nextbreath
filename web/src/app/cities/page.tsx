import type { Metadata } from "next";
import Toolbar from "@/components/Toolbar";
import Cities from "@/components/Cities";
import Compare from "@/components/Compare";

export const metadata: Metadata = { title: "City rankings" };

export default function Page() {
  return (<><Toolbar /><Compare /><Cities /></>);
}
