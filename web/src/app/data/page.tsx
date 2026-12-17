import type { Metadata } from "next";
import DataView from "@/components/DataView";

export const metadata: Metadata = { title: "Dataset" };

export default function Page() {
  return <div className="pt-16"><DataView /></div>;
}
