"use client";

import { useMemo, useState } from "react";
import type { VariantColorOption, VehicleVariant } from "@/types/archive";
import { cn, formatInrLakh } from "@/lib/utils";

interface VariantExplorerProps {
  variants: VehicleVariant[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  colors: VariantColorOption[];
  isDiscontinued?: boolean;
}

export function VariantExplorer({
  variants,
  selectedIndex,
  onSelectIndex,
  colors,
  isDiscontinued,
}: VariantExplorerProps) {
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareIndex, setCompareIndex] = useState(
    variants.length > 1 ? (selectedIndex === 0 ? 1 : 0) : 0
  );

  const selected = variants[selectedIndex] ?? variants[0];
  const compared = variants[compareIndex] ?? variants[0];

  const availableColorsForSelected = useMemo(() => {
    if (!selected) return [];
    const specific = colors.filter((c) => c.availableOnVariantIds?.includes(selected.id));
    return specific;
  }, [colors, selected]);

  const diff = useMemo(() => {
    if (!selected || !compared || selected.id === compared.id) return null;
    const priceDelta =
      selected.priceMinInr != null && compared.priceMinInr != null
        ? compared.priceMinInr - selected.priceMinInr
        : null;
    const addedHighlights = compared.keyHighlights.filter(
      (h) => !selected.keyHighlights.some((s) => s.toLowerCase() === h.toLowerCase())
    );
    const baseOnlyHighlights = selected.keyHighlights.filter(
      (h) => !compared.keyHighlights.some((s) => s.toLowerCase() === h.toLowerCase())
    );
    return { priceDelta, addedHighlights, baseOnlyHighlights };
  }, [selected, compared]);

  return (
    <section className="detail-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="journal-kicker">
            <i /> Powertrain &amp; trims
          </p>
          <h2>Variant explorer</h2>
          <p className="mt-1 text-sm text-[#56584e]">
            {variants.length} recorded {variants.length === 1 ? "variant" : "variants"}. Select a
            trim to inspect its exact price, powertrain, and equipment.
          </p>
        </div>

        {variants.length > 1 && (
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-semibold border transition-colors",
              compareOpen
                ? "bg-[#b73529] border-[#b73529] text-white"
                : "bg-white border-[#20211d]/30 text-[#20211d] hover:border-[#20211d]"
            )}
          >
            {compareOpen ? "Hide trim comparison" : "Compare trims side-by-side"}
          </button>
        )}
      </div>

      {/* Variant Selector Cards */}
      <div className="variant-grid">
        {variants.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={i === selectedIndex}
            onClick={() => onSelectIndex(i)}
          >
            <strong>{v.name}</strong>
            <span>
              {v.fuelType} · {v.transmission}
              {v.driveType ? ` · ${v.driveType}` : ""}
            </span>
            <small className="font-semibold text-[#20211d]">
              {v.priceMinInr != null
                ? v.priceMaxInr && v.priceMaxInr > v.priceMinInr
                  ? `${formatInrLakh(v.priceMinInr)} – ${formatInrLakh(v.priceMaxInr)}`
                  : formatInrLakh(v.priceMinInr)
                : "Price not officially disclosed"}
            </small>
            {v.powerBhp != null && (
              <small>
                {v.powerBhp} bhp{v.torqueNm != null ? ` · ${v.torqueNm} Nm` : ""}
              </small>
            )}
            {v.availableTrims?.length ? (
              <small>Trims: {v.availableTrims.join(", ")}</small>
            ) : null}
          </button>
        ))}
      </div>

      {/* Selected Variant Equipment & Key Details */}
      {selected && (
        <div className="mt-5 bg-white border border-[#d6d3ca] p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-semibold text-[#b73529]">Selected variant</p>
            <h3 className="text-xl font-semibold text-[#20211d] mt-1">{selected.name}</h3>
            <p className="text-sm text-[#56584e] mt-1">{selected.engineLabel}</p>
            <p className="text-lg font-semibold text-[#20211d] mt-3">
              {selected.priceMinInr != null
                ? selected.priceMaxInr && selected.priceMaxInr > selected.priceMinInr
                  ? `${formatInrLakh(selected.priceMinInr)} – ${formatInrLakh(selected.priceMaxInr)}`
                  : formatInrLakh(selected.priceMinInr)
                : "Price not officially disclosed"}
            </p>
            <p className="text-xs text-[#66685f] mt-0.5">
              {isDiscontinued ? "Historical ex-showroom" : selected.priceType} · {selected.priceCity} ({selected.priceDate})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-[#66685f]">Power / Torque</p>
              <p className="font-medium mt-0.5">
                {selected.powerBhp != null ? `${selected.powerBhp} bhp` : "N/D"} /{" "}
                {selected.torqueNm != null ? `${selected.torqueNm} Nm` : "N/D"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#66685f]">Drivetrain</p>
              <p className="font-medium mt-0.5">{selected.driveType || "N/D"}</p>
            </div>
            <div>
              <p className="text-xs text-[#66685f]">Seating</p>
              <p className="font-medium mt-0.5">{selected.seatingCapacity} seats</p>
            </div>
            <div>
              <p className="text-xs text-[#66685f]">Boot / Ground Clr.</p>
              <p className="font-medium mt-0.5">
                {selected.bootSpaceL != null ? `${selected.bootSpaceL} L` : "N/D"} /{" "}
                {selected.groundClearanceMm != null ? `${selected.groundClearanceMm} mm` : "N/D"}
              </p>
            </div>
            {availableColorsForSelected.length > 0 && (
              <div className="col-span-2">
                <p className="text-xs text-[#66685f]">Verified colours for this variant</p>
                <p className="text-xs font-medium mt-0.5">
                  {availableColorsForSelected.map((c) => c.name).join(", ")}
                </p>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-[#66685f] mb-2">Key equipment &amp; safety</p>
            {selected.keyHighlights.length > 0 ? (
              <ul className="space-y-1.5 text-sm text-[#32342d] list-disc pl-4">
                {selected.keyHighlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#66685f]">
                Variant-specific equipment breakdown not officially disclosed yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Side-by-Side Trim Comparison */}
      {compareOpen && variants.length > 1 && selected && compared && (
        <div className="mt-5 bg-[#ffffff] border border-[#20211d]/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e5e2d9]">
            <p className="text-sm font-semibold text-[#20211d]">
              Compare <strong>{selected.name}</strong> against:
            </p>
            <select
              value={compareIndex}
              onChange={(e) => setCompareIndex(Number(e.target.value))}
              className="px-3 py-1.5 bg-[#f7f5f0] border border-[#d4d1c7] text-sm font-medium text-[#20211d]"
              aria-label="Select second variant to compare"
            >
              {variants.map((v, i) => (
                <option key={v.id} value={i}>
                  {v.name} {v.priceMinInr ? `(${formatInrLakh(v.priceMinInr)})` : ""}
                </option>
              ))}
            </select>
          </div>

          {diff ? (
            <div className="mt-4 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e5e2d9] text-xs text-[#66685f]">
                      <th className="py-2 pr-4 font-semibold">Metric</th>
                      <th className="py-2 pr-4 font-semibold">{selected.name}</th>
                      <th className="py-2 pr-4 font-semibold">{compared.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efede7]">
                    <tr>
                      <td className="py-2 pr-4 text-[#66685f]">Ex-showroom price</td>
                      <td className="py-2 pr-4 font-medium">
                        {selected.priceMinInr != null ? formatInrLakh(selected.priceMinInr) : "Not disclosed"}
                      </td>
                      <td className="py-2 pr-4 font-medium">
                        {compared.priceMinInr != null ? formatInrLakh(compared.priceMinInr) : "Not disclosed"}
                        {diff.priceDelta != null && diff.priceDelta !== 0 && (
                          <span
                            className={cn(
                              "ml-2 text-xs font-semibold",
                              diff.priceDelta > 0 ? "text-[#b73529]" : "text-emerald-700"
                            )}
                          >
                            ({diff.priceDelta > 0 ? "+" : "−"}
                            {formatInrLakh(Math.abs(diff.priceDelta))})
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#66685f]">Fuel / Transmission</td>
                      <td className="py-2 pr-4">
                        {selected.fuelType} · {selected.transmission}
                      </td>
                      <td className="py-2 pr-4">
                        {compared.fuelType} · {compared.transmission}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#66685f]">Power / Torque</td>
                      <td className="py-2 pr-4">
                        {selected.powerBhp != null ? `${selected.powerBhp} bhp` : "N/D"} /{" "}
                        {selected.torqueNm != null ? `${selected.torqueNm} Nm` : "N/D"}
                      </td>
                      <td className="py-2 pr-4">
                        {compared.powerBhp != null ? `${compared.powerBhp} bhp` : "N/D"} /{" "}
                        {compared.torqueNm != null ? `${compared.torqueNm} Nm` : "N/D"}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#66685f]">Drivetrain / Seats</td>
                      <td className="py-2 pr-4">
                        {selected.driveType} · {selected.seatingCapacity} seats
                      </td>
                      <td className="py-2 pr-4">
                        {compared.driveType} · {compared.seatingCapacity} seats
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-[#66685f]">Claimed efficiency / range</td>
                      <td className="py-2 pr-4">{selected.mileageKmpl ?? "N/D"}</td>
                      <td className="py-2 pr-4">{compared.mileageKmpl ?? "N/D"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {(diff.addedHighlights.length > 0 || diff.baseOnlyHighlights.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {diff.addedHighlights.length > 0 && (
                    <div className="bg-[#f7f5f0] border border-[#e5e2d9] p-3.5">
                      <p className="text-xs font-semibold text-[#b73529] mb-1.5">
                        Additional highlights in {compared.name}
                      </p>
                      <ul className="list-disc pl-4 text-xs text-[#20211d] space-y-1">
                        {diff.addedHighlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {diff.baseOnlyHighlights.length > 0 && (
                    <div className="bg-[#f7f5f0] border border-[#e5e2d9] p-3.5">
                      <p className="text-xs font-semibold text-[#56584e] mb-1.5">
                        Listed only on {selected.name}
                      </p>
                      <ul className="list-disc pl-4 text-xs text-[#20211d] space-y-1">
                        {diff.baseOnlyHighlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#66685f]">
              Choose two different variants to see price and equipment differences.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
