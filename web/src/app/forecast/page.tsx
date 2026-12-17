import type { Metadata } from "next";
import Toolbar from "@/components/Toolbar";
import Forecast from "@/components/Forecast";

export const metadata: Metadata = { title: "72-hour forecast" };

export default function Page() {
  return (<><Toolbar /><Forecast /></>);
}
