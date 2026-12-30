import assets from "@/data/studio-assets.json";
import records from "@/data/studio-editions.json";
import type { Edition, EditorialSlide } from "./studio-editorial";
import type { StudioImage } from "./studio-content";

export const checked = "2026-12-29";
const asset = (key: keyof typeof assets): StudioImage => ({
  url: assets[key].url, source: assets[key].source, label: assets[key].label,
  credit: assets[key].credit, media: assets[key].media
});
export const studioLibrary = Object.keys(assets).map(k => asset(k as keyof typeof assets));
const originals = records as Edition[];
const comparison = originals[0];
const study = originals[1];
for (const edition of originals) {
  for (const slide of edition.slides) {
    slide.images = slide.images.map(image => studioLibrary.find(i => i.url === image.url) || image);
  }
}
const evidence = [...comparison.sources, {
  id: "honda-history", title: "Honda founding history", publisher: "Honda Global",
  url: "https://global.honda/en/about/history-digest/75years-history/chapter1/section1/",
  checked, kind: "Manufacturer" as const
}];
function slide(layout: EditorialSlide["layout"], title: string, copy: string,
  images: (keyof typeof assets)[], factIds: string[], sourceIds: string[]): EditorialSlide {
  return { layout, title, copy, images: images.map(asset), factIds, sourceIds };
}
const closing = () => slide("closing", "Want to know more about these cars?",
  "Explore detailed vehicle specifications, variants, prices, colours, comparisons, photographs and the latest automotive updates.",
  ["city-overhead"], [], []);
const base = { checked, sources: evidence, facts: comparison.facts, direction: "Cinematic" as const,
  size: "Portrait" as const, reviewed: false };

comparison.slides[4].images = [asset("virtus-red")];
comparison.slides[6].images = [asset("city-motion"), asset("virtus-hero")];
comparison.slides[6].recommendations = [
  {label: "Choose City if", copy: "You want the e:HEV strong-hybrid option."},
  {label: "Choose Virtus if", copy: "You prefer the 1.5 TSI with a 7-speed DSG."}
];
comparison.slides[7] = closing();
study.slides[5] = closing();

export const EDITIONS: Edition[] = [
  comparison, study,
  {...base, id: "city-cover", topic: "Honda City · Single image", format: "Single image",
    vehicleIds: ["veh-honda-city"], caption: "The updated Indian-market Honda City, in focus.",
    hashtags: ["IndianAutoArchive", "HondaCity", "Sedan"],
    slides: [slide("cover", "Honda City", "The 2026 India update, in focus.", ["city-hero"], [], ["honda", "city-brochure"])]},
  {...base, id: "city-launch", topic: "Honda City · Launch news", format: "News",
    vehicleIds: ["veh-honda-city"], caption: "Honda announced the updated City in India on 22 May 2026. Delhi launch prices began at ₹11,99,900 ex-showroom.",
    hashtags: ["IndianAutoArchive", "HondaCity", "LaunchNews"],
    slides: [slide("cover", "City, updated", "India launch · 22 May 2026 · from ₹11,99,900 ex-showroom in Delhi.", ["city-hero"], ["city-price"], ["honda", "city-check"])]},
  {...base, id: "city-powertrain", topic: "Honda City · Powertrain explained", format: "Automotive facts",
    vehicleIds: ["veh-honda-city"], caption: "The City offers conventional petrol and e:HEV hybrid powertrains. The hybrid figure is combined system output.",
    hashtags: ["IndianAutoArchive", "HondaCity", "Hybrid"], slides: [
      slide("cover", "Two ways to drive", "Inside the Honda City powertrains.", ["city-hero"], ["city-power"], ["honda", "city-check"]),
      {...slide("power", "Output explained", "Petrol engine output and hybrid combined output are different measures.", ["city-front"], ["city-power"], ["honda", "city-check"]),
        metrics: [{name:"Petrol engine",value:121,unit:"PS"},{name:"e:HEV combined",value:126,unit:"PS"}]},
      slide("design", "Transmission choices", "The petrol pairs with a 6-speed manual or CVT. The e:HEV uses an e-CVT.", ["city-dash", "city-motion"], ["city-power"], ["honda", "city-check"]),
      closing()
    ]},
  {...base, id: "honda-brand", topic: "Honda · Brand spotlight", format: "Brand spotlight",
    vehicleIds: ["veh-honda-city"], caption: "Honda began in Hamamatsu in 1948. Our India spotlight looks at the updated City and the announced ZR-V e:HEV debut.",
    hashtags: ["IndianAutoArchive", "Honda", "BrandSpotlight"], slides: [
      slide("cover", "Honda in focus", "From the brand archive to the Indian-market City.", ["city-hero"], [], ["honda-history", "honda"]),
      slide("design", "The Honda story", "Honda Motor Co. was founded in Hamamatsu in 1948. Its early work included auxiliary bicycle engines.", ["city-rear", "city-front"], [], ["honda-history"]),
      slide("cabin", "India, 2026", "Honda’s May announcement introduced the updated City and the ZR-V e:HEV to India.", ["city-cabin", "city-screen"], [], ["honda"]),
      closing()
    ]}
];
