import type { Metadata } from "next";
import Toolbar from "@/components/Toolbar";
import Health from "@/components/Health";

export const metadata: Metadata = { title: "Health advice" };

export default function Page() {
  return (<><Toolbar /><Health /></>);
}
