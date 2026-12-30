import { notFound } from "next/navigation";
import { MANUFACTURERS, MARKET_LAUNCHES, VEHICLES, getManufacturerBySlug } from "@/data";
import { MANUFACTURER_WEBSITES } from "@/data/catalog/manufacturer-websites";
import { ManufacturerProfile } from "@/components/manufacturer/ManufacturerProfile";

export function generateStaticParams() {
  return MANUFACTURERS.map((m) => ({ slug: m.slug }));
}

export default async function ManufacturerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const manufacturer = getManufacturerBySlug(slug);
  if (!manufacturer) notFound();

  const vehicles = VEHICLES.filter((v) => v.manufacturerSlug === slug);
  const launches = MARKET_LAUNCHES.filter((l) => l.manufacturerSlug === slug);
  const officialUrl = manufacturer.officialWebsite ?? MANUFACTURER_WEBSITES[manufacturer.slug];

  return (
    <ManufacturerProfile
      manufacturer={manufacturer}
      vehicles={vehicles}
      launches={launches}
      officialUrl={officialUrl}
    />
  );
}
