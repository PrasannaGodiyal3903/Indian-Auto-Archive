import type { StudioFormat, StudioImage } from "./studio-content";

export type Direction = "Cinematic" | "Atelier" | "Technical";
export type OutputSize = "Portrait" | "Square" | "Story";
export type Layout = "cover" | "design" | "cabin" | "power" | "price" | "features" | "verdict" | "closing";
export type Metric = { name: string; value: number; unit: string; display?: string };
export type EditorialImage = StudioImage & { data?: string };
export type EditorialSlide = {
  title: string; copy: string; layout: Layout; images: EditorialImage[];
  metrics?: Metric[]; sourceIds: string[]; factIds: string[];
  matrix?: { columns: [string,string]; rows: {label:string; values:[string,string]}[] };
  recommendations?: {label:string;copy:string}[];
};
export type Evidence = { id: string; title: string; url: string; publisher: string; checked: string; kind: "Manufacturer" | "Cross-check" | "Editorial" };
export type Fact = { id: string; text: string; sources: string[]; checked: string };
export type Edition = {
  id: string; topic: string; format: StudioFormat; vehicleIds: string[]; checked: string;
  sources: Evidence[]; facts: Fact[]; slides: EditorialSlide[]; caption: string; hashtags: string[];
  direction: Direction; size: OutputSize; reviewed: boolean;
};
export const dimensions: Record<OutputSize, [number, number]> = {
  Portrait: [1080,1350], Square: [1080,1080], Story: [1080,1920]
};
export const websiteUrl = process.env.NEXT_PUBLIC_ARCHIVE_URL || "";
