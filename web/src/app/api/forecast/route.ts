import { NextResponse } from "next/server";
import { getForecasts } from "@/lib/live";

export async function GET() {
  const data = await getForecasts();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
  });
}
