import { z } from "zod";

export const vehicleFilterSchema = z.object({
  query: z.string().max(120).optional().default(""),
  manufacturer: z.string().max(64).optional().default("All"),
  bodyType: z.string().max(64).optional().default("All"),
  fuelType: z.string().max(64).optional().default("All"),
  transmission: z.string().max(64).optional().default("All"),
  priceSegment: z.string().max(32).optional().default("All"),
  seating: z.string().max(12).optional().default("All"),
  sort: z
    .enum(["featured", "price-asc", "price-desc", "power-desc", "recent", "alpha"])
    .optional()
    .default("featured"),
});

export const searchQuerySchema = z.object({
  q: z.string().max(120).optional().default(""),
});

export type VehicleFilterInput = z.infer<typeof vehicleFilterSchema>;
