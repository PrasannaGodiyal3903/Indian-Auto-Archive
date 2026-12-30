"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, Plus, X } from "lucide-react";
import {
 VEHICLES,
 getPrimaryVariant,
 getVehicleBySlugKey,
 getVehicleHref,
 getVehicleSlugKey,
} from "@/data";
import { cn, formatInrLakh } from "@/lib/utils";

const CHART_COLORS = ["#E53935", "#60A5FA", "#EAB308"];

interface CompareStudioProps {
 initialSlugs?: string[];
}

export function CompareStudio({ initialSlugs }: CompareStudioProps) {
 const router = useRouter();
 const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
 initialSlugs && initialSlugs.length >= 1
      ? initialSlugs.slice(0, 3)
 : ["honda-elevate", "toyota-fortuner"]
  );
 const [onlyDiffs, setOnlyDiffs] = useState(false);
 const [copied, setCopied] = useState(false);

 const selectedVehicles = useMemo(
    () =>
 selectedSlugs
        .map((s) => getVehicleBySlugKey(s))
        .filter((v): v is NonNullable<typeof v> => Boolean(v)),
 [selectedSlugs]
  );

 const sharePath = `/compare/${selectedSlugs.join("-vs-")}`;

 const addSlot = (slugKey: string) => {
 if (!slugKey || selectedSlugs.includes(slugKey) || selectedSlugs.length >= 3) return;
 const next = [...selectedSlugs, slugKey];
 setSelectedSlugs(next);
 router.replace(`/compare/${next.join("-vs-")}`, { scroll: false });
  };

 const removeSlot = (slugKey: string) => {
 const next = selectedSlugs.filter((s) => s !== slugKey);
 setSelectedSlugs(next);
 if (next.length >= 2) {
 router.replace(`/compare/${next.join("-vs-")}`, { scroll: false });
    } else {
 router.replace("/compare", { scroll: false });
    }
  };

 const copyShareLink = async () => {
 try {
 await navigator.clipboard.writeText(`${window.location.origin}${sharePath}`);
 setCopied(true);
 setTimeout(() => setCopied(false), 1800);
    } catch {
 setCopied(false);
    }
  };

 const chartData = useMemo(() => {
 const metrics = [
      { label: "Power (PS)", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).powerPs ?? null },
      { label: "Torque (Nm)", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).torqueNm },
      { label: "Ground clearance (mm)", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).groundClearanceMm },
      { label: "Boot space (L)", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).bootSpaceL },
 ];
 return metrics.map((m) => {
 return { label: m.label, values: selectedVehicles.map(v => m.get(v)) };
    });
  }, [selectedVehicles]);

 const rows = useMemo(() => {
 const defs = [
      { label: "Model Year / Gen", get: (v: (typeof selectedVehicles)[0]) => `${v.generations[0].modelYear} · ${v.generations[0].generationCode}` },
      { label: "Reference Variant", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).name },
      { label: "Price (Ex-showroom)", get: (v: (typeof selectedVehicles)[0]) => `${formatInrLakh(getPrimaryVariant(v).priceMinInr)} (${getPrimaryVariant(v).priceDate})` },
      { label: "Body Type", get: (v: (typeof selectedVehicles)[0]) => v.bodyType },
      { label: "Fuel Type", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).fuelType },
      { label: "Engine", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).engineLabel },
      { label: "Displacement", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).displacementCc ? `${getPrimaryVariant(v).displacementCc} cc` : "Not available" },
      { label: "Max Power", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).powerPs ? `${getPrimaryVariant(v).powerPs} PS` : `${getPrimaryVariant(v).powerBhp ?? "N/A"} bhp` },
      { label: "Max Torque", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).torqueNm ? `${getPrimaryVariant(v).torqueNm} Nm` : "Not available" },
      { label: "Transmission", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).transmission },
      { label: "Drive Type", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).driveType },
      { label: "Claimed Mileage", get: (v: (typeof selectedVehicles)[0]) => {
 const p = getPrimaryVariant(v);
 return p.mileageKmpl && p.mileageType !== "Unavailable" ? `${/km|kWh|kg/i.test(p.mileageKmpl) ? p.mileageKmpl : p.mileageKmpl + " km/l"} (${p.mileageType})` : "Not officially certified";
      }},
      { label: "Ground Clearance", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).groundClearanceMm ? `${getPrimaryVariant(v).groundClearanceMm} mm` : "Not available" },
      { label: "Boot Space", get: (v: (typeof selectedVehicles)[0]) => getPrimaryVariant(v).bootSpaceL ? `${getPrimaryVariant(v).bootSpaceL} litres` : "Not available" },
      { label: "Seating Capacity", get: (v: (typeof selectedVehicles)[0]) => `${getPrimaryVariant(v).seatingCapacity} Seater` },
      { label: "Safety Rating", get: (v: (typeof selectedVehicles)[0]) => v.generations[0].safetyRating ? `${v.generations[0].safetyRating.adultStars}★ Adult (${v.generations[0].safetyRating.authority} ${v.generations[0].safetyRating.testYear})` : "Not tested / unavailable" },
 ];
 return defs.map((d) => {
 const values = selectedVehicles.map(d.get);
 const hasDiff = new Set(values).size > 1;
 return { label: d.label, values, hasDiff };
    });
  }, [selectedVehicles]);

 const availableToAdd = VEHICLES.filter(
    (v) => !selectedSlugs.includes(getVehicleSlugKey(v))
  );

 return (
    <div className="bg-obsidian pt-24 pb-20 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="eyebrow-accent mb-3">Head-to-Head Specification Matrix</p>
            <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-ink-primary">
 Compare Studio
            </h1>
            <p className="text-sm md:text-base text-ink-secondary mt-3 max-w-2xl">
 Compare up to three verified Indian-market vehicles side by side with visual difference highlighting and dynamic telemetry charts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none border border-hairline px-3 py-2 bg-surface">
              <input
 type="checkbox"
 checked={onlyDiffs}
 onChange={(e) => setOnlyDiffs(e.target.checked)}
 className="accent-crimson"
 />
              <span>Highlight differences only</span>
            </label>
            <button
 type="button"
 onClick={copyShareLink}
 className="inline-flex items-center gap-2 px-4 py-2 border border-hairline-strong hover:border-crimson text-xs tracking-normal text-ink-primary transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Link Copied" : "Share Comparison"}</span>
            </button>
          </div>
        </div>

        {/* Selected Vehicle Cards Row */}
        <div className="py-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {selectedVehicles.map((vehicle, idx) => {
 const p = getPrimaryVariant(vehicle);
 return (
              <div
 key={vehicle.id}
 className="bg-surface border border-hairline overflow-hidden flex flex-col"
 style={{ borderTopColor: CHART_COLORS[idx], borderTopWidth: "2px" }}
              >
                <div className="relative aspect-[16/9] bg-obsidian overflow-hidden">
                  <img
 src={vehicle.heroImageUrl}
 alt={vehicle.heroImageAlt}
 className="w-full h-full object-cover"
 />
                  <button
                    type="button"
                    onClick={() => removeSlot(getVehicleSlugKey(vehicle))}
                    className="absolute top-3 right-3 p-1.5 bg-[#f7f5f0]/95 border border-[#d4d1c7] hover:border-crimson hover:bg-crimson text-[#20211d] hover:text-white transition-colors"
                    aria-label={`Remove ${vehicle.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs tracking-normal text-ink-muted">
                      {vehicle.manufacturerName} · {vehicle.generations[0].modelYear}
                    </p>
                    <Link
 href={getVehicleHref(vehicle)}
 className="font-display text-xl font-medium text-ink-primary hover:text-crimson transition-colors"
                    >
                      {vehicle.name}
                    </Link>
                    <p className="text-xs text-ink-secondary mt-0.5">{p.name}</p>
                  </div>
                  <span className="font-display text-base text-ink-primary tabular-nums shrink-0">
                    {formatInrLakh(p.priceMinInr)}
                  </span>
                </div>
              </div>
            );
          })}

          {selectedVehicles.length < 3 && (
            <div className="bg-graphite border border-dashed border-hairline-strong p-6 flex flex-col items-center justify-center gap-4 min-h-[240px]">
              <Plus className="h-6 w-6 text-crimson" />
              <p className="font-display text-lg text-ink-primary">Add Vehicle to Compare</p>
              <select
 defaultValue=""
 onChange={(e) => {
 addSlot(e.target.value);
 e.target.value = "";
                }}
 className="w-full max-w-xs px-3 py-2.5 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
              >
                <option value="" disabled>
 Select an archived vehicle...
                </option>
                {availableToAdd.map((v) => (
                  <option key={v.id} value={getVehicleSlugKey(v)}>
                    {v.manufacturerName} {v.name} ({v.generations[0].modelYear})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Performance & Dimension Bar Chart */}
        {selectedVehicles.length >= 2 && (
          <div className="mb-10 p-6 md:p-8 bg-graphite border border-hairline">
            <div className="mb-6">
              <p className="eyebrow-accent mb-1">Visual Telemetry</p>
              <h2 className="font-display text-2xl font-medium text-ink-primary">
 Key Mechanical Comparison
              </h2>
            </div>
            <div className="comparison-charts">{chartData.map(metric => {
 const max = Math.max(1, ...metric.values.map(v => v ?? 0));
 return <div key={metric.label}><h3>{metric.label}</h3>
                {metric.values.map((value, i) => <div className="comparison-bar" key={selectedVehicles[i].id}>
                  <span>{selectedVehicles[i].name}</span>
                  <div><i style={{ width: value == null ? "0%" : (value / max * 100) + "%", background: CHART_COLORS[i] }}/></div>
                  <strong>{value ?? "—"}</strong>
                </div>)}
              </div>;
            })}</div>
          </div>
        )}

        {/* Comparison Table */}
        <div className="border border-hairline bg-surface overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline bg-graphite">
                <th className="py-4 px-6 text-xs tracking-[0.2em] text-ink-muted w-56">
 Specification
                </th>
                {selectedVehicles.map((v) => (
                  <th
 key={v.id}
 className="py-4 px-6 font-display text-base font-medium text-ink-primary"
                  >
                    {v.manufacturerName} {v.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {rows
                .filter((r) => (!onlyDiffs ? true : r.hasDiff))
                .map((row) => (
                  <tr
 key={row.label}
 className={cn(
                      "transition-colors",
 row.hasDiff ? "bg-crimson/[0.03]" : "bg-transparent"
                    )}
                  >
                    <td className="py-4 px-6 text-xs tracking-[0.1em] text-ink-secondary font-medium">
                      <span className="inline-flex items-center gap-2">
                        {row.hasDiff && (
                          <span className="h-1.5 w-1.5 rounded-full bg-crimson" title="Differs across compared vehicles" />
                        )}
                        {row.label}
                      </span>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
 key={`${row.label}-${idx}`}
 className="py-4 px-6 text-sm text-ink-primary tabular-nums"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
