"use client";

import { useMemo, useState } from "react";
import type { VariantColorOption, VehicleAsset, VehicleVariant } from "@/types/archive";
import { cn } from "@/lib/utils";

interface ColourSelectorProps {
  colors: VariantColorOption[];
  variants: VehicleVariant[];
  assets: VehicleAsset[];
  selectedVariantId?: string;
  onSelectColorAsset?: (assetUrl: string) => void;
}

export function ColourSelector({
  colors,
  variants,
  assets,
  selectedVariantId,
  onSelectColorAsset,
}: ColourSelectorProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [finishFilter, setFinishFilter] = useState<string>("All");

  const finishes = useMemo(() => {
    const list = Array.from(new Set(colors.map((c) => c.finish)));
    return list.length > 1 ? ["All", ...list] : [];
  }, [colors]);

  const filtered = useMemo(() => {
    return finishFilter === "All"
      ? colors
      : colors.filter((c) => c.finish === finishFilter);
  }, [colors, finishFilter]);

  const active = filtered[selectedIndex] ?? filtered[0];

  const matchingAsset = useMemo(() => {
    if (!active) return undefined;
    const key = active.name.toLowerCase();
    return assets.find((a) => a.colorName?.toLowerCase() === key);
  }, [active, assets]);

  if (colors.length === 0) {
    return (
      <section className="detail-section">
        <p className="journal-kicker">
          <i /> Exterior finishes
        </p>
        <h2>Exterior colours</h2>
        <p className="mt-3 text-sm text-[#5e6056]">
          Official Indian-market exterior colour palette has not been verified yet for this model.
          We do not display placeholder swatches in place of verified manufacturer paint names.
        </p>
      </section>
    );
  }

  const eligibleVariants = active?.availableOnVariantIds?.length
    ? variants.filter((v) => active.availableOnVariantIds?.includes(v.id))
    : [];

  const isAvailableOnSelected =
    !selectedVariantId ||
    !active?.availableOnVariantIds?.length ||
    active.availableOnVariantIds.includes(selectedVariantId);

  return (
    <section className="detail-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="journal-kicker">
            <i /> Exterior finishes
          </p>
          <h2>Colour selector</h2>
        </div>

        {finishes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {finishes.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFinishFilter(f);
                  setSelectedIndex(0);
                }}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                  finishFilter === f
                    ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
                    : "bg-white border-[#d4d1c7] text-[#4d4f46] hover:border-[#20211d]"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Swatch grid */}
      <div className="mt-5 flex flex-wrap gap-3" role="radiogroup" aria-label="Exterior paint colours">
        {filtered.map((c, idx) => {
          const isSelected = active?.name === c.name && idx === filtered.indexOf(active);
          const bgStyle =
            c.finish === "Dual-Tone" && c.dualToneRoofHex
              ? {
                  background: `linear-gradient(135deg, ${c.dualToneRoofHex} 0%, ${c.dualToneRoofHex} 45%, ${c.hex} 46%, ${c.hex} 100%)`,
                }
              : { backgroundColor: c.hex };

          return (
            <button
              key={`${c.name}-${c.finish}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelectedIndex(idx);
                const match = assets.find(
                  (a) => a.colorName?.toLowerCase() === c.name.toLowerCase()
                );
                if (match && onSelectColorAsset) {
                  onSelectColorAsset(match.url);
                }
              }}
              className={cn(
                "flex items-center gap-2.5 bg-white border px-3.5 py-2 text-left transition-all",
                isSelected
                  ? "border-[#b73529] ring-1 ring-[#b73529] shadow-sm"
                  : "border-[#d6d3ca] hover:border-[#20211d]",
                c.discontinued && "opacity-60"
              )}
            >
              <span
                className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                style={bgStyle}
                aria-hidden="true"
              />
              <span className="flex flex-col">
                <span className="text-sm font-medium text-[#20211d] leading-tight">
                  {c.name}
                  {c.discontinued ? " (Discontinued)" : ""}
                </span>
                <span className="text-[11px] text-[#66685f] leading-tight mt-0.5">
                  {c.finish}
                  {c.specialEdition ? " · Special Edition" : ""}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected colour detail strip */}
      {active && (
        <div className="mt-4 bg-white border border-[#d6d3ca] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span
              className="w-10 h-10 rounded-full border border-black/15 shrink-0"
              style={
                active.finish === "Dual-Tone" && active.dualToneRoofHex
                  ? {
                      background: `linear-gradient(135deg, ${active.dualToneRoofHex} 0%, ${active.dualToneRoofHex} 45%, ${active.hex} 46%, ${active.hex} 100%)`,
                    }
                  : { backgroundColor: active.hex }
              }
            />
            <div>
              <p className="text-base font-semibold text-[#20211d]">
                {active.name}
                {active.paintCode ? (
                  <span className="ml-2 text-xs font-normal text-[#66685f]">
                    Code: {active.paintCode}
                  </span>
                ) : (
                  <span className="ml-2 text-xs font-normal text-[#787a70]">
                    Approximate visual swatch
                  </span>
                )}
              </p>
              <p className="text-xs text-[#56584e] mt-0.5">
                {active.finish} finish
                {active.discontinued ? " · Historically offered / discontinued" : ""}
                {active.notes ? ` · ${active.notes}` : ""}
              </p>
              <p className="text-xs text-[#66685f] mt-1">
                {eligibleVariants.length > 0 ? (
                  <>
                    Verified on: <strong>{eligibleVariants.map((v) => v.trimLevel || v.name).join(", ")}</strong>
                    {!isAvailableOnSelected && (
                      <span className="ml-2 text-[#b73529] font-medium">
                        (Not listed on currently selected variant)
                      </span>
                    )}
                  </>
                ) : (
                  "Trim-wise colour availability varies by variant and dealer stock — confirm with official brochure before booking."
                )}
              </p>
            </div>
          </div>

          {matchingAsset && onSelectColorAsset && (
            <button
              type="button"
              onClick={() => onSelectColorAsset(matchingAsset.url)}
              className="px-3.5 py-2 text-xs font-semibold bg-[#20211d] text-[#f7f5f0] hover:bg-[#b73529] transition-colors"
            >
              Show photo in {active.name}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
