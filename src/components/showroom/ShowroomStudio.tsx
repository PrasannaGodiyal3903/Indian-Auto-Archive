"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
 Camera,
 Pause,
 Play,
 RotateCcw,
 ShieldCheck,
 Sun,
 Upload,
 X,
} from "lucide-react";
import { VEHICLES, getVehicleHref, getVehicleSlugKey } from "@/data";
import type {
 CameraPresetKey,
 StudioEnvironment,
} from "@/components/showroom/VehicleViewer";
import { cn } from "@/lib/utils";

const VehicleViewer = dynamic(
  () => import("@/components/showroom/VehicleViewer").then((m) => m.VehicleViewer),
  {
 ssr: false,
 loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-obsidian text-ink-muted text-xs tracking-[0.2em]">
 Loading React Three Fiber Studio...
      </div>
    ),
  }
);

const CAMERA_BUTTONS: { key: CameraPresetKey; label: string }[] = [
  { key: "threeQuarter", label: "3/4 View" },
  { key: "front", label: "Front" },
  { key: "rear", label: "Rear" },
  { key: "left", label: "Left" },
  { key: "right", label: "Right" },
  { key: "top", label: "Top" },
];

const ENVIRONMENTS: { key: StudioEnvironment; label: string }[] = [
  { key: "dark-studio", label: "Dark Studio" },
  { key: "bright-studio", label: "Bright Studio" },
  { key: "outdoor", label: "Outdoor" },
];

const WHEEL_FINISHES = [
  { name: "Machined Silver", hex: "#AEB4BD" },
  { name: "Gunmetal Grey", hex: "#4D535C" },
  { name: "Satin Black", hex: "#1B1E24" },
  { name: "Bronze Alloy", hex: "#8B6E4E" },
];
const STUDIO_PAINTS = [
  { name: "Studio Silver", hex: "#AEB4BD", finish: "Metallic" as const },
  { name: "Studio Graphite", hex: "#4D535C", finish: "Metallic" as const },
  { name: "Studio Black", hex: "#1B1E24", finish: "Solid" as const },
  { name: "Studio Red", hex: "#9E2422", finish: "Metallic" as const },
];

const INTERIOR_ACCENTS = [
  { name: "Obsidian Charcoal", hex: "#181A1E" },
  { name: "Cool Slate Grey", hex: "#5A6069" },
  { name: "Saddle Cognac", hex: "#7A4B2A" },
];

export function ShowroomStudio() {
 const searchParams = useSearchParams();
 const initialVehicleKey = searchParams.get("vehicle") ?? "byd-seal";
 const initialVehicle =
 VEHICLES.find((v) => getVehicleSlugKey(v) === initialVehicleKey) ?? VEHICLES[0];

 const [selectedSlug, setSelectedSlug] = useState(getVehicleSlugKey(initialVehicle));
 const vehicle =
 VEHICLES.find((v) => getVehicleSlugKey(v) === selectedSlug) ?? VEHICLES[0];
 const gen = vehicle.generations[0];

 const [paint, setPaint] = useState(gen.paintOptions[0] ?? STUDIO_PAINTS[0]);
 const [wheelFinish, setWheelFinish] = useState(WHEEL_FINISHES[0]);
 const [interiorAccent, setInteriorAccent] = useState(INTERIOR_ACCENTS[0]);
 const [environment, setEnvironment] = useState<StudioEnvironment>("dark-studio");
 const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>("threeQuarter");
 const [autoRotate, setAutoRotate] = useState(true);

 const [customModelUrl, setCustomModelUrl] = useState<string | null>(null);
 const [customModelName, setCustomModelName] = useState<string | null>(null);
 const [meshCount, setMeshCount] = useState<number | null>(null);
 const [loadError, setLoadError] = useState<string | null>(null);

 const fileInputRef = useRef<HTMLInputElement>(null);

 useEffect(() => {
 setPaint(gen.paintOptions[0] ?? STUDIO_PAINTS[0]);
  }, [gen]);

 useEffect(() => {
 return () => {
 if (customModelUrl?.startsWith("blob:")) {
 URL.revokeObjectURL(customModelUrl);
      }
    };
  }, [customModelUrl]);

 const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;
 if (customModelUrl?.startsWith("blob:")) {
 URL.revokeObjectURL(customModelUrl);
    }
 const url = URL.createObjectURL(file);
 setLoadError(null);
 setMeshCount(null);
 setCustomModelUrl(url);
 setCustomModelName(file.name);
  };

 const clearCustomModel = () => {
 if (customModelUrl?.startsWith("blob:")) {
 URL.revokeObjectURL(customModelUrl);
    }
 setCustomModelUrl(null);
 setCustomModelName(null);
 setMeshCount(null);
 setLoadError(null);
 if (fileInputRef.current) fileInputRef.current.value = "";
  };

 return (
    <div className="bg-obsidian pt-20 min-h-screen flex flex-col">
      {/* Top Status Strip */}
      <div className="border-b border-hairline bg-graphite px-5 md:px-10 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="eyebrow-accent">Interactive 3D Showroom · WebGL PBR Pipeline</p>
            <h1 className="font-display text-2xl md:text-3xl font-medium text-ink-primary mt-1">
              {vehicle.manufacturerName} {vehicle.name} ({gen.modelYear})
              <span className="text-ink-muted text-sm ml-3">
                {customModelUrl ? "Licensed GLB Attached" : "Calibration Rig Mode"}
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
 value={selectedSlug}
 onChange={(e) => setSelectedSlug(e.target.value)}
 className="px-3 py-2 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
 aria-label="Select archive vehicle reference"
            >
              {VEHICLES.map((v) => (
                <option key={v.id} value={getVehicleSlugKey(v)}>
                  {v.manufacturerName} {v.name} ({v.generations[0].modelYear})
                </option>
              ))}
            </select>

            <input
 ref={fileInputRef}
 type="file"
 accept=".glb,.gltf"
 onChange={handleFileUpload}
 className="hidden"
 />
            <button
 type="button"
 onClick={() => fileInputRef.current?.click()}
 className="inline-flex items-center gap-2 px-4 py-2 bg-crimson hover:bg-crimson-hover text-white text-xs tracking-normal transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Attach GLB / GLTF</span>
            </button>

            {customModelUrl && (
              <button
 type="button"
 onClick={clearCustomModel}
 className="inline-flex items-center gap-1.5 px-3 py-2 border border-hairline hover:border-crimson text-xs tracking-normal text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Showroom Stage */}
      <div className="flex-1 grid lg:grid-cols-12 min-h-[620px]">
        {/* 3D Canvas */}
        <div className="lg:col-span-9 relative h-[520px] lg:h-auto bg-obsidian border-b lg:border-b-0 lg:border-r border-hairline">
          <VehicleViewer
 modelUrl={customModelUrl ?? (gen.hasVerified3DModel ? gen.model3DUrl : null) ?? null}
 paintHex={paint?.hex ?? "#5A5F66"}
 paintFinish={paint?.finish ?? "Metallic"}
 wheelFinishHex={wheelFinish.hex}
 environment={environment}
 cameraPreset={cameraPreset}
 autoRotate={autoRotate}
 onModelLoaded={(count) => setMeshCount(count)}
 onModelError={(msg) => setLoadError(msg)}
 />

          {/* Accuracy Overlay Badge */}
          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            <div className="px-3 py-2 bg-obsidian/82 backdrop-blur-sm border border-hairline-strong max-w-md pointer-events-auto">
              <div className="flex items-center gap-2 text-xs tracking-normal text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {customModelName
                    ? `Custom GLB: ${customModelName}${meshCount ? ` (${meshCount} meshes)` : ""}`
 : "3D Accuracy Policy Active"}
                </span>
              </div>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                {customModelName
                  ? "Local GLB/GLTF mesh loaded with automatic scale normalization, contact shadows, and PBR paint material bindings."
 : "No verified GLB is bundled for this model year. The studio displays a material sample until you attach a model."}
              </p>
              {loadError && (
                <p className="text-xs text-crimson mt-1">Error: {loadError}</p>
              )}
            </div>

            <button
 type="button"
 onClick={() => setAutoRotate((r) => !r)}
 className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-obsidian/80 border border-hairline text-xs tracking-normal text-ink-primary hover:border-crimson"
            >
              {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{autoRotate ? "Pause Orbit" : "Auto Orbit"}</span>
            </button>
          </div>

          {/* Bottom Camera Preset Bar */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-center gap-1.5">
            <div className="flex flex-wrap items-center gap-1 p-1.5 bg-obsidian/85 backdrop-blur-sm border border-hairline">
              <Camera className="h-3.5 w-3.5 text-crimson mx-1.5 hidden sm:block" />
              {CAMERA_BUTTONS.map((btn) => (
                <button
 key={btn.key}
 type="button"
 onClick={() => setCameraPreset(btn.key)}
 className={cn(
                    "px-2.5 py-1.5 text-xs tracking-normal transition-colors",
 cameraPreset === btn.key
                      ? "bg-crimson text-white"
 : "text-ink-secondary hover:text-ink-primary hover:bg-surface"
                  )}
                >
                  {btn.label}
                </button>
              ))}
              <button
 type="button"
 onClick={() => {
 setCameraPreset("threeQuarter");
 setAutoRotate(true);
                }}
 className="px-2.5 py-1.5 text-ink-secondary hover:text-ink-primary border-l border-hairline ml-1 inline-flex items-center gap-1 text-xs tracking-normal"
 title="Reset camera"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Configurator Sidebar */}
        <aside className="lg:col-span-3 bg-graphite p-6 space-y-7 overflow-y-auto">
          {/* Paint Colour */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Paint Shader</p>
              <span className="text-xs text-ink-primary">{paint?.name}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
                {(gen.paintOptions.length ? gen.paintOptions : STUDIO_PAINTS).map((opt) => (
                <button
 key={opt.name}
 type="button"
 onClick={() => setPaint(opt)}
 title={`${opt.name} (${opt.finish})`}
 className={cn(
                    "aspect-square border-2 transition-transform",
 paint?.name === opt.name
                      ? "border-crimson scale-105"
 : "border-white/15 hover:border-white/40"
                  )}
 style={{ backgroundColor: opt.hex }}
 aria-label={`Apply ${opt.name} paint`}
 />
              ))}
            </div>
            <p className="text-xs text-ink-muted tracking-normal">
 Finish: {paint?.finish} · Clearcoat PBR
            </p>
          </div>

          {/* Environment Switcher */}
          <div className="space-y-3 pt-5 border-t border-hairline">
            <div className="flex items-center gap-2">
              <Sun className="h-3.5 w-3.5 text-crimson" />
              <p className="eyebrow">Lighting Environment</p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {ENVIRONMENTS.map((env) => (
                <button
 key={env.key}
 type="button"
 onClick={() => setEnvironment(env.key)}
 className={cn(
                    "px-3.5 py-2.5 border text-left text-xs tracking-normal transition-colors",
 environment === env.key
                      ? "border-crimson bg-crimson-muted text-ink-primary"
 : "border-hairline bg-surface text-ink-secondary hover:text-ink-primary"
                  )}
                >
                  {env.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wheel Finish */}
          <div className="space-y-3 pt-5 border-t border-hairline">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Wheel Alloy Finish</p>
              <span className="text-xs text-ink-secondary">{wheelFinish.name}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {WHEEL_FINISHES.map((wf) => (
                <button
 key={wf.name}
 type="button"
 onClick={() => setWheelFinish(wf)}
 title={wf.name}
 className={cn(
                    "h-8 border-2",
 wheelFinish.name === wf.name ? "border-crimson" : "border-white/15"
                  )}
 style={{ backgroundColor: wf.hex }}
 />
              ))}
            </div>
          </div>

          {/* Interior Trim Reference */}
          <div className="space-y-3 pt-5 border-t border-hairline">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Interior Reference</p>
              <span className="text-xs text-ink-secondary">{interiorAccent.name}</span>
            </div>
            <div className="flex gap-2">
              {INTERIOR_ACCENTS.map((ia) => (
                <button
 key={ia.name}
 type="button"
 onClick={() => setInteriorAccent(ia)}
 title={ia.name}
 className={cn(
                    "flex-1 h-7 border-2",
 interiorAccent.name === ia.name ? "border-crimson" : "border-white/15"
                  )}
 style={{ backgroundColor: ia.hex }}
 />
              ))}
            </div>
            <p className="text-xs text-ink-muted">
 Interior material swaps apply automatically when loading models with interior mesh tags.
            </p>
          </div>

          {/* Photographic Gallery Shortcut */}
          <div className="pt-5 border-t border-hairline space-y-3">
            <p className="eyebrow">Verified Photographic Dossier</p>
            <Link
 href={getVehicleHref(vehicle)}
 className="block border border-hairline hover:border-crimson overflow-hidden transition-colors"
            >
              <img
 src={vehicle.heroImageUrl}
 alt={vehicle.heroImageAlt}
 className="w-full aspect-[16/9] object-cover"
 />
              <div className="p-3 bg-surface text-xs text-ink-primary flex items-center justify-between">
                <span>Inspect Full Specs</span>
                <span className="text-crimson ">→</span>
              </div>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
