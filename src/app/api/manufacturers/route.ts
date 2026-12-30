import { NextRequest, NextResponse } from "next/server";
import { MANUFACTURERS } from "@/data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin");
  const active = MANUFACTURERS.filter((m) => m.activeInIndia);
  const filtered =
    origin && origin !== "All"
      ? active.filter((m) => m.originGroup === origin)
      : active;

  return NextResponse.json({
    count: filtered.length,
    manufacturers: filtered,
  });
}
