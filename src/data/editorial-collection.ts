import { VEHICLES } from "@/data";

// Each entry has a reviewed >=1600x900 image suitable for a wide editorial crop.
// Order controls the opening cover story. The catalog remains the source of vehicle data.
export const COVER_STORIES = [
  { id: "veh-kia-ev6", line: "A new shape for electric performance" },
  { id: "veh-byd-sealion7", line: "Electric grand touring with blade battery engineering" },
  { id: "veh-mahindra-thar-roxx", line: "Five-door practicality meets serious 4×4 hardware" },
  { id: "veh-toyota-fortuner", line: "The enduring appeal of the ladder-frame SUV",
    priceLabel: "From ₹34.76 lakh", priceSource: "https://tweb.toyotabharat.com/fortuner.html" },
  { id: "veh-honda-elevate", line: "A fresh take on the everyday SUV",
    priceLabel: "From ₹11.80 lakh", priceSource: "https://www.hondacarindia.com/honda-elevate/faq" },
  { id: "veh-kia-carens-clavis", line: "A family mover with a different point of view" },
];

export const coverStories: { id: string; line: string; vehicle: (typeof VEHICLES)[number]; priceLabel?: string; priceSource?: string }[] = COVER_STORIES.flatMap(story => {
  const vehicle = VEHICLES.find(v => v.id === story.id && (v.status === "Active" || v.status === "Newly Launched") &&
    !v.heroImageUrl.startsWith("data:"));
  return vehicle ? [{ ...story, vehicle }] : [];
});

export function editorialVehicle(id: string) {
  return VEHICLES.find(v => v.id === id && (v.status === "Active" || v.status === "Newly Launched") &&
    !v.heroImageUrl.startsWith("data:"));
}
