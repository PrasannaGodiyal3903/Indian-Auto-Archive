import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { VEHICLES, getVehicleByRoute, getVehicleHref } from "@/data";
import { VehicleDetailView } from "@/components/vehicle/VehicleDetailView";
import { cardThumbUrl } from "@/lib/utils";

interface PageProps {
  params: Promise<{ manufacturer: string; model: string; year: string }>;
}

export async function generateStaticParams() {
  return VEHICLES.flatMap((v) =>
    v.generations.map((g) => ({
      manufacturer: v.manufacturerSlug,
      model: v.slug,
      year: String(g.modelYear),
    }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { manufacturer, model, year } = await params;
  const result = getVehicleByRoute(manufacturer, model, Number(year));
  if (!result) return { title: "Vehicle Not Found" };
  return {
    title: `${result.vehicle.manufacturerName} ${result.vehicle.name} (${year})`,
    description: result.vehicle.description,
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { manufacturer, model, year } = await params;
  const result = getVehicleByRoute(manufacturer, model, Number(year));
  if (!result) notFound();

  const vehicle = result.vehicle;
  const generation = vehicle.generations[result.generationIndex];
  const relatedVehicles = VEHICLES.filter(
    (v) =>
      v.id !== vehicle.id &&
      (v.status === "Active" || v.status === "Newly Launched") &&
      (v.bodyType === vehicle.bodyType || v.manufacturerSlug === vehicle.manufacturerSlug) &&
      !v.heroImageUrl.startsWith("data:")
  )
    .slice(0, 4)
    .map((rv) => ({
      id: rv.id,
      name: rv.name,
      manufacturerName: rv.manufacturerName,
      href: getVehicleHref(rv),
      heroImageUrl: cardThumbUrl(rv.heroImageUrl),
      rawHeroImageUrl: rv.heroImageUrl,
      heroImageAlt: rv.heroImageAlt,
    }));

  return (
    <VehicleDetailView
      vehicle={vehicle}
      generation={generation}
      relatedVehicles={relatedVehicles}
    />
  );
}
