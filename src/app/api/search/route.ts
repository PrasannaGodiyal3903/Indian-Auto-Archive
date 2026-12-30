import { NextRequest, NextResponse } from "next/server";
import { getVehicleHref, globalSearch } from "@/data";
import { cardThumbUrl } from "@/lib/utils";
import { searchQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({
    q: searchParams.get("q") ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  const results = globalSearch(parsed.data.q);

  return NextResponse.json({
    vehicles: results.vehicles.slice(0, 12).map((v) => {
      const gen = v.generations[0];
      const primary = gen.variants.find((vr) => vr.isReferenceVariant) ?? gen.variants[0];
      return {
        id: v.id,
        name: v.name,
        manufacturerName: v.manufacturerName,
        bodyType: v.bodyType,
        modelYear: gen.modelYear,
        fuelType: primary?.fuelType ?? "Petrol",
        priceMinInr: v.marketPriceReference?.amount ?? primary?.priceMinInr ?? null,
        heroImageUrl: cardThumbUrl(v.heroImageUrl),
        rawHeroImageUrl: v.heroImageUrl,
        heroImageAlt: v.heroImageAlt,
        status: v.status,
        href: getVehicleHref(v),
      };
    }),
    manufacturers: results.manufacturers.slice(0, 10).map((m) => ({
      id: m.id,
      name: m.name,
      slug: m.slug,
      originGroup: m.originGroup,
      activeInIndia: m.activeInIndia,
    })),
    milestones: results.milestones.slice(0, 6).map((h) => ({
      id: h.id,
      manufacturerName: h.manufacturerName,
      modelName: h.modelName,
      year: h.year,
      decade: h.decade,
      productionPeriod: h.productionPeriod,
    })),
  });
}
