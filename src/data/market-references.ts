import type { Vehicle } from "@/types/archive";
import listedPrices from "./listed-prices.json";

// Published launch prices are dated reference prices, not live dealer quotes.
export const MARKET_REFERENCES: Record<string, { amount: number; date: string; source: string }> = {
  "veh-tata-punch": { amount:574000, date:"Tata listed ex-showroom price", source:"https://tatamotors-prod.adobecqms.net/punch/ice/price.html" },
  "veh-tata-altroz": { amount:599000, date:"Tata listed ex-showroom price", source:"https://tatamotors-prod.adobecqms.net/altroz/ice/price.html" },
  "veh-tata-nexon": { amount:739000, date:"Tata listed ex-showroom price", source:"https://tatamotors-prod.adobecqms.net/nexon/ice/price.html" },
  "veh-tata-harrier": { amount:1299000, date:"Tata listed ex-showroom price", source:"https://tatamotors-prod.adobecqms.net/harrier/ice/price.html" },
  "veh-tata-safari": { amount:1339000, date:"Tata listed ex-showroom price", source:"https://tatamotors-prod.adobecqms.net/safari/ice/price.html" },
  "veh-honda-city": { amount:1199900, date:"May 2026 launch, Delhi", source:"https://www.hondacarindia.com/press-release/new-honda-city-marks-india-debut-of-its-global-sporty-hybrid-suv-all-new-zrv" },
  "veh-skoda-kushaq": { amount:1069000, date:"March 2026 launch", source:"https://www.skoda-auto.co.in/news/news-detail/skoda-auto-india-redefines-value-performance-and-safety-with-launch-of-the-easy-to-love-new-kushaq" },
  "veh-hyundai-exter": { amount:579900, date:"March 2026 launch", source:"https://www.hyundai.com/content/dam/hyundai/in/en/images/hyundai-story/news/2026/exter-launch-ready-shine.pdf" },
  "veh-renault-duster": { amount:1049000, date:"March 2026 launch", source:"https://www.renault.co.in/press-and-media.html" },
  "veh-hyundai-creta": { amount:1090700, date:"Hyundai India listed starting price", source:"https://www.hyundai.com/in/en/find-a-car/creta/price" },
};

export function getPriceReference(vehicle: Vehicle) {
  const curated = MARKET_REFERENCES[vehicle.id] ?? (listedPrices as Record<string, { amount:number; date:string; source:string }>)[vehicle.id];
  if (curated) return curated;
  const recorded = vehicle.generations[0]?.variants
    .filter(v => v.priceMinInr != null && v.priceMinInr > 0 && v.priceType === "Ex-showroom")
    .sort((a,b) => (a.priceMinInr ?? Infinity) - (b.priceMinInr ?? Infinity))[0];
  if (!recorded?.priceMinInr) return undefined;
  return { amount:recorded.priceMinInr, date: `Recorded ${recorded.priceDate || "ex-showroom price"}`, source:"" };
}

export const RECENT_MILESTONES = [
  { id:"veh-honda-city", title:"Honda City facelift", date:"22 May 2026", summary:"Updated sedan with 1.5-litre petrol and e:HEV hybrid options." },
  { id:"veh-skoda-kushaq", title:"Škoda Kushaq facelift", date:"21 March 2026", summary:"Refreshed styling and an eight-speed automatic for the 1.0 TSI." },
  { id:"veh-hyundai-exter", title:"Hyundai Exter facelift", date:"20 March 2026", summary:"Revised cabin and exterior with six airbags standard." },
  { id:"veh-renault-duster", title:"Renault Duster", date:"17 March 2026", summary:"The Duster returned to India with two turbo-petrol engines." },
  { id:"veh-tata-punch", title:"Tata Punch facelift", date:"January 2026", summary:"Updated design and cabin, with a new turbo-petrol option." },
];
