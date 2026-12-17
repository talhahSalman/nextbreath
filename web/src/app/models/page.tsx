import type { Metadata } from "next";
import Arena from "@/components/Arena";
import Explorer from "@/components/Explorer";
import Architecture from "@/components/Architecture";
import Training from "@/components/Training";

export const metadata: Metadata = { title: "Models" };

export default function Page() {
  return <div className="pt-16"><Arena /><Explorer /><Architecture /><Training /></div>;
}
