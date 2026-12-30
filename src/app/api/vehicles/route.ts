import { NextRequest, NextResponse } from "next/server";
import { filterAndSortVehicles } from "@/data";
import { vehicleFilterSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = vehicleFilterSchema.safeParse({
    query: searchParams.get("query") ?? "",
    manufacturer: searchParams.get("manufacturer") ?? "All",
    bodyType: searchParams.get("bodyType") ?? "All",
    fuelType: searchParams.get("fuelType") ?? "All",
    transmission: searchParams.get("transmission") ?? "All",
    priceSegment: searchParams.get("priceSegment") ?? "All",
    seating: searchParams.get("seating") ?? "All",
    sort: searchParams.get("sort") ?? "featured",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid filter parameters", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const vehicles = filterAndSortVehicles(parsed.data);
  return NextResponse.json({
    count: vehicles.length,
    source: "verified-archive-repository",
    vehicles,
  });
}
