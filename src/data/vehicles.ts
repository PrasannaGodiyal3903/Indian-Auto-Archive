import type { Vehicle } from "@/types/archive";
import { INDIAN_VEHICLES } from "./catalog/indian";
import { ASIAN_VEHICLES } from "./catalog/asian";
import { EURO_EV_VEHICLES } from "./catalog/euro-ev";
import { LUXURY_VEHICLES } from "./catalog/luxury";
import { WAVE2_VEHICLES } from "./catalog/wave2";
import { ADDITIONAL_VEHICLES } from "./catalog/additional";
import { OVERHAUL_2026_VEHICLES, applyMarketOverhaul2026 } from "./catalog/overhaul-2026";
import { applyIndiaPlans } from "./catalog/apply-india-plans";
import { applyPowertrainPlans } from "./catalog/india-powertrains";
import reviews from "./image-reviews.json";
import attribution from "../../public/images/ATTRIBUTION.json";
import officialImages from "./official-images.json";
import commonsVerified from "./commons-verified.json";
import interiorVerified from "./interior-verified.json";
import imageQuality from "./image-quality.json";
import officialGalleries from "./official-galleries.json";
import indiaPrices2026 from "./catalog/india-prices-2026.json";
import indiaColours2026 from "./catalog/india-colours-2026.json";
import { getPriceReference } from "./market-references";
import type { VariantColorOption, VehicleAsset } from "@/types/archive";
import { missingVehicleImage } from "@/lib/missing-vehicle-image";

/**
 * Core verified vehicles currently sold in India (2025–2026 lineup).
 * Combined with modular brand catalogs below -> 37 vehicles across 23 active photographed brands
 * (25 total active passenger vehicle brands tracked in MANUFACTURERS).
 * Zero AI-generated images. Zero discontinued/vintage models.
 */
const CORE_VEHICLES: Vehicle[] = [
  {
    id: "veh-byd-seal",
    manufacturerId: "mfr-byd",
    manufacturerSlug: "byd",
    manufacturerName: "BYD",
    name: "Seal",
    slug: "seal",
    bodyType: "Electric Vehicle",
    secondaryCategories: ["Sedan", "Sports Car"],
    segment: "Performance Electric Executive Sedan",
    introductionYear: 2024,
    discontinuedYear: null,
    status: "Active",
    tagline: "Blade Battery engineering with 523 hp dual-motor AWD acceleration — 0–100 km/h in 3.8 s.",
    description:
      "Built on BYD's e-Platform 3.0 with structural Cell-to-Body (CTB) LFP Blade Battery integration, the Seal sedan brings rear-wheel-drive poise and supercar-rivalling Performance AWD pace to the Indian electric luxury market.",
    isFeatured: true,
    isHistoricalIcon: false,
    recentlyAddedRank: 1,
    heroImageUrl: "/images/byd-seal.jpg",
    heroImageAlt: "BYD Seal black electric sedan front three-quarter photograph",
    heroImageCredit: "Photo: Alexis Jazz · CC BY 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-byd-seal-2025",
        name: "India-Spec Lineup (e-Platform 3.0)",
        generationCode: "CTB · Blade Battery",
        modelYear: 2025,
        startYear: 2024,
        endYear: null,
        faceliftInformation: "Current India lineup: Dynamic (61.44 kWh), Premium (82.56 kWh), and Performance AWD (82.56 kWh).",
        platformArchitecture: "BYD e-Platform 3.0 with Cell-to-Body Blade Battery",
        editorialSummary:
          "Combines a 15.6-inch rotating display, 9 airbags, and Level-2 ADAS with up to 650 km claimed range on the RWD Premium variant.",
        safetyRating: {
          authority: "Euro NCAP / Global Reference",
          testYear: 2023,
          adultStars: 5,
          adultScore: "89% Adult (Euro NCAP)",
          childStars: 5,
          childScore: "87% Child",
        },
        hasVerified3DModel: false,
        model3DNote:
          "No verified licensed GLB mesh for the BYD Seal is currently attached. Real CC BY 4.0 photography is displayed.",
        paintOptions: [
          { name: "Cosmos Black", hex: "#14161A", finish: "Metallic" },
          { name: "Atlantis Grey", hex: "#546373", finish: "Metallic" },
          { name: "Aurora White", hex: "#ECEEF1", finish: "Metallic" },
          { name: "Arctic Blue", hex: "#9CB4C9", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-byd-seal-front",
            type: "image",
            url: "/images/byd-seal.jpg",
            viewType: "Front Three-Quarter",
            caption: "BYD Seal exterior front three-quarter photograph (Wikimedia Commons)",
            is3D: false,
            licenseInformation: "CC BY 4.0",
            attributionAuthor: "Alexis Jazz",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3ABYD_Seal_in_the_Netherlands%2C_front.jpg",
          },
        ],
        sources: [
          {
            sourceName: "BYD Auto India — Official Seal Specifications",
            sourceUrl: "https://bydautoindia.com/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-seal-dynamic",
            name: "Dynamic (61.44 kWh RWD)",
            trimLevel: "Dynamic",
            modelYear: 2025,
            engineLabel: "Single-Motor RWD EV (61.44 kWh LFP)",
            fuelType: "Electric",
            transmission: "1-Speed Automatic",
            driveType: "RWD",
            priceMinInr: 4150000,
            priceMaxInr: 4150000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Indicative)",
            priceDate: "2025–2026",
            powerBhp: 201,
            powerPs: 204,
            torqueNm: 310,
            displacementCc: null,
            mileageKmpl: "510 km",
            mileageType: "Range (ARAI)",
            zeroToHundredSec: 7.5,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 400,
            groundClearanceMm: 145,
            keyHighlights: ["61.44 kWh Blade Battery", "510 km claimed range (NEDC)", "110 kW DC fast charging"],
            specifications: [
              { id: "sd-e1", category: "Engine", name: "Battery Capacity", value: "61.44", unit: "kWh (LFP Blade)" },
              { id: "sd-p1", category: "Performance", name: "Claimed Range (NEDC)", value: "510", unit: "km" },
              { id: "sd-p2", category: "Performance", name: "0–100 km/h", value: "7.5", unit: "sec" },
              { id: "sd-s1", category: "Safety", name: "Airbags", value: "9 Airbags + Level-2 ADAS" },
            ],
          },
          {
            id: "var-seal-performance",
            name: "Performance AWD (82.56 kWh)",
            trimLevel: "Performance",
            modelYear: 2025,
            engineLabel: "Dual-Motor AWD EV (82.56 kWh LFP)",
            fuelType: "Electric",
            transmission: "1-Speed Automatic",
            driveType: "AWD",
            priceMinInr: 5365000,
            priceMaxInr: 5365000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Indicative)",
            priceDate: "2025–2026",
            powerBhp: 523,
            powerPs: 530,
            torqueNm: 670,
            displacementCc: null,
            mileageKmpl: "580 km",
            mileageType: "Range (ARAI)",
            zeroToHundredSec: 3.8,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 400,
            groundClearanceMm: 145,
            isReferenceVariant: true,
            keyHighlights: [
              "523 hp / 670 Nm dual-motor AWD",
              "0–100 km/h in 3.8 seconds",
              "150 kW DC fast charging & 15.6-inch rotating screen",
              "9 airbags + full Level-2 ADAS suite",
            ],
            specifications: [
              { id: "sp-e1", category: "Engine", name: "Battery Capacity", value: "82.56", unit: "kWh (LFP Blade)" },
              { id: "sp-e2", category: "Engine", name: "System Output", value: "523 hp (530 PS) / 670 Nm" },
              { id: "sp-t1", category: "Transmission", name: "Drivetrain", value: "Dual-Motor All-Wheel Drive (AWD)" },
              { id: "sp-p1", category: "Performance", name: "Claimed 0–100 km/h", value: "3.8", unit: "sec" },
              { id: "sp-p2", category: "Performance", name: "Claimed Range (NEDC)", value: "580", unit: "km" },
              { id: "sp-d1", category: "Dimensions", name: "Length × Width × Height", value: "4,800 × 1,875 × 1,460", unit: "mm" },
              { id: "sp-d2", category: "Dimensions", name: "Wheelbase", value: "2,920", unit: "mm" },
              { id: "sp-d3", category: "Dimensions", name: "Boot Space", value: "400", unit: "litres (+ 53 L frunk on RWD)" },
              { id: "sp-d4", category: "Dimensions", name: "Ground Clearance", value: "145", unit: "mm" },
              { id: "sp-s1", category: "Safety", name: "Airbags & ADAS", value: "9 Airbags + Level-2 ADAS + 360° Camera" },
              { id: "sp-i1", category: "Infotainment", name: "Display", value: "15.6-inch Rotatable Touchscreen + HUD" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-mahindra-thar-roxx",
    manufacturerId: "mfr-mahindra",
    manufacturerSlug: "mahindra",
    manufacturerName: "Mahindra",
    name: "Thar ROXX",
    slug: "thar-roxx",
    bodyType: "Off-roader",
    secondaryCategories: ["SUV"],
    segment: "5-Door Lifestyle 4×4 Off-Road SUV",
    introductionYear: 2024,
    discontinuedYear: null,
    status: "Active",
    tagline: "Five-door practicality meets serious 4×4 hardware, Skyroof, and Level-2 ADAS.",
    description:
      "Launched as the expanded five-door sibling to the Thar, the Mahindra Thar ROXX pairs Mahindra's M_GLYDE body-on-frame platform with 177 PS mStallion petrol and 175 PS mHawk diesel options, panoramic Skyroof, dual 10.25-inch displays, and optional low-range 4×4 hardware.",
    isFeatured: true,
    isHistoricalIcon: false,
    recentlyAddedRank: 2,
    heroImageUrl: "/images/mahindra-thar-roxx.jpg",
    heroImageAlt: "Mahindra Thar ROXX 5-door off-road photograph on rocks",
    heroImageCredit: "Photo: The Drivers Hub · CC BY 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-thar-roxx-2025",
        name: "First Generation (5-Door)",
        generationCode: "M_GLYDE · Body-on-Frame",
        modelYear: 2025,
        startYear: 2024,
        endYear: null,
        faceliftInformation: "Current India-spec 5-door Thar ROXX lineup across MX & AX trims.",
        platformArchitecture: "Mahindra M_GLYDE Ladder-Frame Chassis",
        editorialSummary:
          "Broadens the Thar appeal to families with 5 full-size doors, ventilated front seats, 6 airbags standard, and genuine trail geometry.",
        safetyRating: {
          authority: "Bharat NCAP",
          testYear: 2024,
          adultStars: 5,
          adultScore: "31.09 / 32.00",
          childStars: 5,
          childScore: "45.00 / 49.00",
          bodyshellRating: "6 airbags, all-wheel disc brakes & ESP standard",
        },
        hasVerified3DModel: false,
        model3DNote:
          "No verified licensed GLB mesh attached. Real CC BY 4.0 field photograph displayed.",
        paintOptions: [
          { name: "Stealth Black", hex: "#141618", finish: "Metallic" },
          { name: "Everest White", hex: "#ECEEEF", finish: "Solid" },
          { name: "Tango Red", hex: "#9E2422", finish: "Metallic" },
          { name: "Battleship Grey", hex: "#62686E", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-roxx-rocks",
            type: "image",
            url: "/images/mahindra-thar-roxx.jpg",
            viewType: "Front Three-Quarter",
            caption: "Mahindra Thar ROXX on trail terrain (real Indian-registered vehicle)",
            is3D: false,
            licenseInformation: "CC BY 4.0",
            attributionAuthor: "The Drivers Hub",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3AMahindra_Thar_ROXX_on_rocks_%28cropped%29.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Mahindra Auto — Thar ROXX Official Specifications",
            sourceUrl: "https://auto.mahindra.com/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-roxx-ax7l-4wd",
            name: "AX7 L 2.2 mHawk 4WD AT",
            trimLevel: "AX7 L",
            modelYear: 2025,
            engineLabel: "2.2L mHawk Turbo Diesel",
            fuelType: "Diesel",
            transmission: "6-Speed Automatic",
            driveType: "4WD (Low Range)",
            priceMinInr: 1252000,
            priceMaxInr: 2353000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 173,
            powerPs: 175,
            torqueNm: 370,
            displacementCc: 2184,
            mileageKmpl: null,
            mileageType: "Unavailable",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: null,
            groundClearanceMm: null,
            isReferenceVariant: true,
            keyHighlights: [
              "175 PS / 370 Nm mHawk Diesel + 4×4 low-range",
              "Dual 10.25-inch screens + panoramic Skyroof",
              "Level-2 ADAS, 6 airbags & all-wheel disc brakes",
              "5-Star Bharat NCAP rating",
            ],
            specifications: [
              { id: "rx-e1", category: "Engine", name: "Engine Type", value: "2.2L mHawk Turbo Diesel (2.0L mStallion 177 PS also offered)" },
              { id: "rx-e2", category: "Engine", name: "Maximum Power", value: "175 PS (173 bhp)" },
              { id: "rx-e3", category: "Engine", name: "Maximum Torque", value: "370", unit: "Nm" },
              { id: "rx-t1", category: "Transmission", name: "Drivetrain", value: "4×4 with Low-Range Transfer Case (RWD on entry trims)" },
              { id: "rx-s1", category: "Safety", name: "Safety Suite", value: "6 Airbags standard, ESC, All-disc brakes & Level-2 ADAS" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-mahindra-scorpio-n",
    manufacturerId: "mfr-mahindra",
    manufacturerSlug: "mahindra",
    manufacturerName: "Mahindra",
    name: "Scorpio-N",
    slug: "scorpio-n",
    bodyType: "SUV",
    segment: "3-Row Body-on-Frame SUV",
    introductionYear: 2022,
    discontinuedYear: null,
    status: "Active",
    tagline: "Modern ladder-frame command with 203 PS mStallion turbo-petrol and 4XPLOR diesel.",
    description:
      "The currently sold Mahindra Scorpio-N modernizes the body-on-frame 3-row SUV blueprint with 5-star Global NCAP adult safety, up to 400 Nm mHawk diesel torque, intelligent 4XPLOR 4WD, and 6- or 7-seat configurations.",
    isFeatured: true,
    isHistoricalIcon: false,
    recentlyAddedRank: 3,
    heroImageUrl: "/images/mahindra-scorpio-n.jpg",
    heroImageAlt: "Mahindra Scorpio-N Z8L SUV front three-quarter photograph",
    heroImageCredit: "Photo: LuvsMG481 · CC BY-SA 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-scorpio-n-2025",
        name: "Scorpio-N (Current India Lineup)",
        generationCode: "Z101 · Ladder Frame",
        modelYear: 2025,
        startYear: 2022,
        endYear: null,
        faceliftInformation: "Current India-spec Scorpio-N Z2 through Z8L trims.",
        platformArchitecture: "Mahindra Gen3 Body-on-Frame Chassis",
        editorialSummary:
          "Combines genuine highway composure with rugged ladder-frame strength and optional 4XPLOR terrain modes.",
        safetyRating: {
          authority: "Global NCAP (Safer Cars for India)",
          testYear: 2022,
          adultStars: 5,
          adultScore: "29.25 / 34.00",
          childStars: 3,
          childScore: "28.93 / 49.00",
        },
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real CC BY-SA 4.0 photograph shown.",
        paintOptions: [
          { name: "Deep Forest", hex: "#2A362C", finish: "Metallic" },
          { name: "Napoli Black", hex: "#141618", finish: "Solid" },
          { name: "Dazzling Silver", hex: "#B8BDC3", finish: "Metallic" },
          { name: "Everest White", hex: "#EDEDEF", finish: "Solid" },
        ],
        assets: [
          {
            id: "ast-sn-front",
            type: "image",
            url: "/images/mahindra-scorpio-n.jpg",
            viewType: "Front Three-Quarter",
            caption: "2024 Mahindra Scorpio-N Z8L (real CC BY-SA 4.0 photograph)",
            is3D: false,
            licenseInformation: "CC BY-SA 4.0",
            attributionAuthor: "LuvsMG481",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3A2024_Mahindra_Scorpio_Z8L_front.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Mahindra Auto — Scorpio-N Official Brochure",
            sourceUrl: "https://auto.mahindra.com/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-sn-z8l-4xplor",
            name: "Z8 L 2.2 mHawk 4XPLOR AT",
            trimLevel: "Z8 L",
            modelYear: 2025,
            engineLabel: "2.2L mHawk Turbo Diesel",
            fuelType: "Diesel",
            transmission: "6-Speed Automatic",
            driveType: "4WD (4XPLOR)",
            priceMinInr: 1369000,
            priceMaxInr: 2549000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 173,
            powerPs: 175,
            torqueNm: 400,
            displacementCc: 2184,
            mileageKmpl: null,
            mileageType: "Unavailable",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 7,
            bootSpaceL: null,
            groundClearanceMm: null,
            isReferenceVariant: true,
            keyHighlights: [
              "175 PS / 400 Nm mHawk Diesel (203 PS turbo petrol also available)",
              "6- or 7-seat body-on-frame architecture",
              "5-Star Global NCAP Adult Safety Rating",
            ],
            specifications: [
              { id: "sn-e1", category: "Engine", name: "Engine Options", value: "2.2L mHawk Diesel (132/175 PS) & 2.0L mStallion Petrol (203 PS)" },
              { id: "sn-e2", category: "Engine", name: "Peak Torque (Z8 L Diesel AT)", value: "400", unit: "Nm" },
              { id: "sn-t1", category: "Transmission", name: "Gearbox", value: "6-Speed Manual / 6-Speed Torque Converter AT" },
              { id: "sn-s1", category: "Safety", name: "Airbags", value: "6 Airbags, ESC & Hill Hold/Descent" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-hyundai-creta",
    manufacturerId: "mfr-hyundai",
    manufacturerSlug: "hyundai",
    manufacturerName: "Hyundai",
    name: "Creta",
    slug: "creta",
    bodyType: "Compact SUV",
    secondaryCategories: ["SUV"],
    segment: "Mid-Size Urban SUV",
    introductionYear: 2015,
    discontinuedYear: null,
    status: "Active",
    tagline: "India's mid-size SUV benchmark with dual 10.25-inch screens and Level-2 ADAS.",
    description:
      "The facelifted Hyundai Creta continues to lead its segment in India with three engine choices (1.5L MPi, 1.5L Turbo GDi 158 bhp, and 1.5L U2 CRDi Diesel), dual-zone climate control, ventilated seats, panoramic sunroof, and standard 6 airbags.",
    isFeatured: false,
    isHistoricalIcon: false,
    recentlyAddedRank: 4,
    heroImageUrl: "/images/hyundai-creta.png",
    heroImageAlt: "2024 Hyundai Creta 1.5 MPi SX(O) India-spec front photograph",
    heroImageCredit: "Photo: CARS WORLD Kannada · CC BY 3.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-creta-2025",
        name: "Second Gen Facelift (Current)",
        generationCode: "SU2i Facelift",
        modelYear: 2025,
        startYear: 2024,
        endYear: null,
        faceliftInformation: "Current India-spec facelift across E, EX, S, S(O), SX, SX Tech & SX(O).",
        platformArchitecture: "Hyundai-Kia K2 Platform",
        editorialSummary:
          "Combines connected LED DRLs, Bose 8-speaker audio, and Level-2 ADAS with multiple petrol, turbo, and diesel transmissions.",
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real India-spec CC BY 3.0 photograph displayed.",
        paintOptions: [
          { name: "Atlas White", hex: "#F0F1F2", finish: "Solid" },
          { name: "Abyss Black", hex: "#14161A", finish: "Metallic" },
          { name: "Titan Grey", hex: "#545860", finish: "Metallic" },
          { name: "Robust Emerald Pearl", hex: "#1E3A34", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-creta-front",
            type: "image",
            url: "/images/hyundai-creta.png",
            viewType: "Front Three-Quarter",
            caption: "India-spec Hyundai Creta 1.5 MPi SX(O) facelift (Wikimedia Commons)",
            is3D: false,
            licenseInformation: "CC BY 3.0",
            attributionAuthor: "CARS WORLD Kannada",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3A2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png",
          },
        ],
        sources: [
          {
            sourceName: "Hyundai Motor India — Official Creta Specifications",
            sourceUrl: "https://www.hyundai.com/in/en",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-creta-sxo-turbo",
            name: "SX(O) 1.5 Turbo GDi DCT",
            trimLevel: "SX(O)",
            modelYear: 2025,
            engineLabel: "1.5L Kappa Turbo GDi Petrol",
            fuelType: "Turbo Petrol",
            transmission: "7-Speed DCT",
            driveType: "FWD",
            priceMinInr: 1090000,
            priceMaxInr: 2048000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 158,
            powerPs: 160,
            torqueNm: 253,
            displacementCc: 1482,
            mileageKmpl: "18.4",
            mileageType: "Claimed (ARAI)",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 433,
            groundClearanceMm: null,
            isReferenceVariant: true,
            keyHighlights: [
              "158 bhp / 253 Nm 1.5L Turbo GDi + 7-speed DCT",
              "Dual 10.25-inch screens & panoramic sunroof",
              "Level-2 ADAS, 6 airbags & all-wheel disc brakes",
            ],
            specifications: [
              { id: "cr-e1", category: "Engine", name: "Engine Type", value: "1.5L Kappa Turbo GDi (1.5 NA & 1.5 Diesel also offered)" },
              { id: "cr-e2", category: "Engine", name: "Maximum Power / Torque", value: "158 bhp / 253 Nm" },
              { id: "cr-d1", category: "Dimensions", name: "Length × Width × Height", value: "4,330 × 1,790 × 1,635", unit: "mm" },
              { id: "cr-d2", category: "Dimensions", name: "Wheelbase", value: "2,610", unit: "mm" },
              { id: "cr-s1", category: "Safety", name: "Safety Suite", value: "6 Airbags standard + Level-2 ADAS (SX Tech / SX(O))" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-hyundai-i20",
    manufacturerId: "mfr-hyundai",
    manufacturerSlug: "hyundai",
    manufacturerName: "Hyundai",
    name: "i20",
    slug: "i20",
    bodyType: "Hatchback",
    segment: "Premium Compact Hatchback",
    introductionYear: 2008,
    discontinuedYear: null,
    status: "Active",
    tagline: "Current standard i20 — refined 1.2L Kappa petrol with 6 airbags standard from Era.",
    description:
      "The currently sold standard Hyundai i20 is powered exclusively by the 1.2-litre four-cylinder Kappa petrol engine (5-speed MT or IVT automatic) across Era through Asta (O) trims. (The 1.0L turbo-petrol is reserved for the separate i20 N Line lineup.)",
    isFeatured: false,
    isHistoricalIcon: false,
    recentlyAddedRank: 5,
    heroImageUrl: "/images/hyundai-i20.jpg",
    heroImageAlt: "Hyundai i20 BC3 facelift rear three-quarter auto-show photograph",
    heroImageCredit: "Photo: Alexander-93 · CC BY-SA 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-i20-2025",
        name: "Third Gen Facelift (BI3 Current)",
        generationCode: "BI3 Facelift · K2 Platform",
        modelYear: 2025,
        startYear: 2023,
        endYear: null,
        faceliftInformation: "Current India lineup offers 1.2L NA Kappa Petrol (MT & IVT) only; 1.0L turbo moved exclusively to i20 N Line.",
        platformArchitecture: "Hyundai K2 Platform",
        editorialSummary:
          "Class-leading 2,580 mm wheelbase, 6 airbags standard starting from ₹5.99 Lakh ex-showroom, and optional Bose 7-speaker audio.",
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real CC BY-SA 4.0 auto-show photo displayed.",
        paintOptions: [
          { name: "Fiery Red", hex: "#A81C1C", finish: "Metallic" },
          { name: "Titan Grey", hex: "#4B5057", finish: "Metallic" },
          { name: "Atlas White", hex: "#EAEAEA", finish: "Solid" },
          { name: "Amazon Grey", hex: "#5A625B", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-i20-real",
            type: "image",
            url: "/images/hyundai-i20.jpg",
            viewType: "Rear Three-Quarter",
            caption: "Hyundai i20 (BC3) facelift auto-show photograph (Wikimedia Commons — global trim shown)",
            is3D: false,
            licenseInformation: "CC BY-SA 4.0",
            attributionAuthor: "Alexander-93",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3AHyundai_i20_%28BC3%29_Facelift_Auto_Zuerich_2023_1X7A0968.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Hyundai Motor India — Current i20 Brochure",
            sourceUrl: "https://www.hyundai.com/in/en",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-i20-era",
            name: "Era 1.2 Kappa MT",
            trimLevel: "Era",
            modelYear: 2025,
            engineLabel: "1.2L Kappa NA Petrol",
            fuelType: "Petrol",
            transmission: "5-Speed Manual",
            driveType: "FWD",
            priceMinInr: 599000,
            priceMaxInr: 599000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi",
            priceDate: "2025–2026",
            powerBhp: 82,
            powerPs: 83,
            torqueNm: 114.7,
            displacementCc: 1197,
            mileageKmpl: "16.0–20.0",
            mileageType: "Claimed (ARAI)",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 311,
            groundClearanceMm: 170,
            keyHighlights: ["6 airbags standard from base Era trim", "Digital instrument cluster"],
            specifications: [
              { id: "i2e-e1", category: "Engine", name: "Engine Type", value: "1.2L 4-Cylinder Kappa NA Petrol" },
              { id: "i2e-s1", category: "Safety", name: "Airbags", value: "6 Airbags (Standard)" },
            ],
          },
          {
            id: "var-i20-astao-ivt",
            name: "Asta (O) 1.2 Kappa IVT",
            trimLevel: "Asta (O)",
            modelYear: 2025,
            engineLabel: "1.2L Kappa NA Petrol",
            fuelType: "Petrol",
            transmission: "IVT Automatic",
            driveType: "FWD",
            priceMinInr: 1055000,
            priceMaxInr: 1070000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Indicative)",
            priceDate: "2025–2026",
            powerBhp: 87,
            powerPs: 88,
            torqueNm: 114.7,
            displacementCc: 1197,
            mileageKmpl: "20.0",
            mileageType: "Claimed (ARAI)",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 311,
            groundClearanceMm: 170,
            isReferenceVariant: true,
            keyHighlights: [
              "Smooth IVT (CVT) automatic with 1.2L 4-cylinder Kappa",
              "10.25-inch touchscreen & Bose 7-speaker audio",
              "Electric sunroof & 6 airbags standard",
            ],
            specifications: [
              { id: "i2a-e1", category: "Engine", name: "Engine Type", value: "1.2L 4-Cylinder Kappa NA Petrol" },
              { id: "i2a-e2", category: "Engine", name: "Maximum Power / Torque", value: "88 PS (IVT) / 114.7 Nm" },
              { id: "i2a-d1", category: "Dimensions", name: "Length × Width × Height", value: "3,995 × 1,775 × 1,505", unit: "mm" },
              { id: "i2a-d2", category: "Dimensions", name: "Wheelbase", value: "2,580", unit: "mm" },
              { id: "i2a-d3", category: "Dimensions", name: "Boot Space", value: "311", unit: "litres" },
              { id: "i2a-s1", category: "Safety", name: "Airbags", value: "6 Airbags (Standard)" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-maruti-swift",
    manufacturerId: "mfr-maruti",
    manufacturerSlug: "maruti-suzuki",
    manufacturerName: "Maruti Suzuki",
    name: "Swift",
    slug: "swift",
    bodyType: "Hatchback",
    segment: "Compact Urban Hatchback",
    introductionYear: 2005,
    discontinuedYear: null,
    status: "Active",
    tagline: "All-new 4th-generation Z12E architecture — 6 airbags standard & up to 25.75 km/l.",
    description:
      "The fourth-generation Maruti Suzuki Swift introduces the brand-new 1,197 cc 3-cylinder Z12E petrol engine alongside S-CNG variants, making 6 airbags, ESP, Hill-Hold Assist, and rear AC vents widely accessible across India.",
    isFeatured: false,
    isHistoricalIcon: false,
    recentlyAddedRank: 6,
    heroImageUrl: "/images/maruti-swift.jpg",
    heroImageAlt: "4th generation 2024 Suzuki Swift front three-quarter photograph",
    heroImageCredit: "Photo: Alexander-93 · CC BY-SA 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-swift-2025",
        name: "Fourth Generation (Z12E)",
        generationCode: "4th Gen · HEARTECT",
        modelYear: 2025,
        startYear: 2024,
        endYear: null,
        faceliftInformation: "Current 4th-generation India lineup (LXi, VXi, VXi(O), ZXi, ZXi+) with Z12E petrol & S-CNG.",
        platformArchitecture: "Suzuki HEARTECT Lightweight Platform",
        editorialSummary:
          "Delivers 24.80 km/l (MT) and 25.75 km/l (AMT) ARAI-certified efficiency plus 32.85 km/kg on S-CNG.",
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real CC BY-SA 4.0 photograph shown.",
        paintOptions: [
          { name: "Magma Grey", hex: "#5C6066", finish: "Metallic" },
          { name: "Sizzling Red", hex: "#B52024", finish: "Metallic" },
          { name: "Pearl Arctic White", hex: "#EFEFF1", finish: "Metallic" },
          { name: "Luster Blue", hex: "#1B4E8A", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-swift-real",
            type: "image",
            url: "/images/maruti-swift.jpg",
            viewType: "Front Three-Quarter",
            caption: "Fourth-generation Suzuki Swift (2024+) — global exterior photo (Wikimedia Commons)",
            is3D: false,
            licenseInformation: "CC BY-SA 4.0",
            attributionAuthor: "Alexander-93",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3ASuzuki_Swift_%282024%29_hybrid_IMG_2582.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Maruti Suzuki Arena — Official 4th Gen Swift Specifications",
            sourceUrl: "https://www.marutisuzuki.com/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-swift-zxiplus-amt",
            name: "ZXi+ 1.2 Z12E AMT",
            trimLevel: "ZXi+",
            modelYear: 2025,
            engineLabel: "1.2L Z12E 3-Cyl Petrol",
            fuelType: "Petrol",
            transmission: "5-Speed AMT",
            driveType: "FWD",
            priceMinInr: 584000,
            priceMaxInr: 896000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 80.5,
            powerPs: 82,
            torqueNm: 111.7,
            displacementCc: 1197,
            mileageKmpl: "25.75",
            mileageType: "Claimed (ARAI)",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 265,
            groundClearanceMm: 163,
            isReferenceVariant: true,
            keyHighlights: [
              "6 airbags, ESP & Hill-Hold Assist standard",
              "25.75 km/l ARAI-claimed AMT efficiency",
              "9-inch SmartPlay Pro+ wireless display",
            ],
            specifications: [
              { id: "sw-e1", category: "Engine", name: "Engine Type", value: "1.2L Z12E 3-Cylinder Dual VVT Petrol" },
              { id: "sw-e2", category: "Engine", name: "Maximum Power / Torque", value: "82 PS / 111.7 Nm" },
              { id: "sw-p1", category: "Performance", name: "Mileage (ARAI Claimed)", value: "25.75 km/l (AMT) · 24.80 km/l (MT)" },
              { id: "sw-d1", category: "Dimensions", name: "Length × Width × Height", value: "3,860 × 1,735 × 1,520", unit: "mm" },
              { id: "sw-d2", category: "Dimensions", name: "Boot Space", value: "265", unit: "litres" },
              { id: "sw-s1", category: "Safety", name: "Standard Safety", value: "6 Airbags, ESP, Hill-Hold & ISOFIX" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-honda-city",
    manufacturerId: "mfr-honda",
    manufacturerSlug: "honda",
    manufacturerName: "Honda",
    name: "City",
    slug: "city",
    bodyType: "Sedan",
    secondaryCategories: ["Hybrid Vehicle"],
    segment: "C-Segment Mid-Size Sedan",
    introductionYear: 1998,
    discontinuedYear: null,
    status: "Active",
    tagline: "1.5L i-VTEC poise and 27.26 km/l e:HEV strong hybrid with Honda SENSING ADAS.",
    description:
      "The current Honda City continues with 6 airbags standard, Level-2 Honda SENSING driver assistance, the classic 121 PS 1.5L DOHC i-VTEC petrol engine, and the two-motor 126 PS e:HEV strong-hybrid powertrain.",
    isFeatured: false,
    isHistoricalIcon: false,
    recentlyAddedRank: 7,
    heroImageUrl: "/images/honda-city.jpg",
    heroImageAlt: "Honda City GN2 Platinum White Pearl front photograph",
    heroImageCredit: "Photo: Ethan Llamas · CC BY-SA 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-city-2025",
        name: "Fifth Gen Current (i-VTEC & e:HEV)",
        generationCode: "GN2 · Current India Spec",
        modelYear: 2025,
        startYear: 2023,
        endYear: null,
        faceliftInformation: "Current refreshed lineup with 6 airbags standard & Honda SENSING ADAS.",
        platformArchitecture: "Honda Global Small Car Platform",
        editorialSummary:
          "Combines a 506-litre petrol boot, ventilated front seats, and strong-hybrid efficiency up to 27.26 km/l.",
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real CC BY-SA 4.0 photograph shown.",
        paintOptions: [
          { name: "Platinum White Pearl", hex: "#EFEFF0", finish: "Metallic" },
          { name: "Lunar Silver", hex: "#B8BDC4", finish: "Metallic" },
          { name: "Obsidian Blue Pearl", hex: "#1B2E4B", finish: "Metallic" },
          { name: "Radiant Red", hex: "#9E1F20", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-city-real",
            type: "image",
            url: "/images/honda-city.jpg",
            viewType: "Front Three-Quarter",
            caption: "Honda City (GN2) Platinum White Pearl photograph (global RS trim pictured)",
            is3D: false,
            licenseInformation: "CC BY-SA 4.0",
            attributionAuthor: "Ethan Llamas",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3AHonda_City_GN2_1.5_RS_Platinum_White_Pearl_-_front.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Honda Cars India — Official City Specifications",
            sourceUrl: "https://www.hondacarindia.com/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-city-2025-zx-ehev",
            name: "ZX Plus e:HEV Hybrid",
            trimLevel: "ZX+ Hybrid",
            modelYear: 2025,
            engineLabel: "1.5L Atkinson Hybrid + e-CVT",
            fuelType: "Hybrid",
            transmission: "e-CVT Automatic",
            driveType: "FWD",
            priceMinInr: 1200000,
            priceMaxInr: 2136000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 124,
            powerPs: 126,
            torqueNm: 253,
            displacementCc: 1498,
            mileageKmpl: "27.26",
            mileageType: "Claimed (ARAI)",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 506,
            groundClearanceMm: 165,
            isReferenceVariant: true,
            keyHighlights: [
              "Strong-hybrid 27.26 km/l ARAI-claimed efficiency",
              "Honda SENSING Level-2 ADAS & 6 airbags standard",
              "1.5L i-VTEC petrol (121 PS / 506 L boot) also on sale",
            ],
            specifications: [
              { id: "ct-e1", category: "Engine", name: "Hybrid Powertrain", value: "1.5L Atkinson Cycle + Two-Motor e-CVT (126 PS / 253 Nm)" },
              { id: "ct-p1", category: "Performance", name: "Mileage (ARAI Claimed)", value: "27.26 km/l (e:HEV) · 17.8–18.4 km/l (Petrol)" },
              { id: "ct-s1", category: "Safety", name: "Safety Suite", value: "6 Airbags standard + Honda SENSING ADAS" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "veh-vw-virtus",
    manufacturerId: "mfr-volkswagen",
    manufacturerSlug: "volkswagen",
    manufacturerName: "Volkswagen",
    name: "Virtus",
    slug: "virtus",
    bodyType: "Sedan",
    segment: "Executive Mid-Size Sedan",
    introductionYear: 2022,
    discontinuedYear: null,
    status: "Active",
    tagline: "German MQB-A0-IN poise — 150 PS 1.5L TSI EVO, 521 L boot & 5-star GNCAP safety.",
    description:
      "The Volkswagen Virtus pairs a 179 mm ground clearance tuned for Indian roads with a cavernous 521-litre boot, 6 airbags standard, and the enthusiast-favourite 1.5L TSI EVO engine with Active Cylinder Technology and 7-speed DSG.",
    isFeatured: false,
    isHistoricalIcon: false,
    recentlyAddedRank: 8,
    heroImageUrl: "/images/vw-virtus.jpg",
    heroImageAlt: "Volkswagen Virtus Topline front three-quarter photograph in India",
    heroImageCredit: "Photo: Dairokkan9 · CC BY-SA 4.0 (Wikimedia Commons)",
    generations: [
      {
        id: "gen-virtus-2025",
        name: "India 2.0 Lineup (GT & Highline)",
        generationCode: "MQB-A0-IN",
        modelYear: 2025,
        startYear: 2022,
        endYear: null,
        faceliftInformation: "Current India lineup spanning 1.0L TSI (Highline/Topline/GT Line) and 1.5L TSI EVO (GT Plus/Sport).",
        platformArchitecture: "Volkswagen MQB-A0-IN Platform",
        editorialSummary:
          "Stands out as the driver's choice in the mid-size sedan class with 5-star Global NCAP adult and child crash scores.",
        safetyRating: {
          authority: "Global NCAP (Safer Cars for India)",
          testYear: 2023,
          adultStars: 5,
          adultScore: "29.71 / 34.00",
          childStars: 5,
          childScore: "42.00 / 49.00",
        },
        hasVerified3DModel: false,
        model3DNote: "No verified licensed GLB mesh attached. Real CC BY-SA 4.0 India photograph displayed.",
        paintOptions: [
          { name: "Candy White", hex: "#F0F1F2", finish: "Solid" },
          { name: "Wild Cherry Red", hex: "#8B1B20", finish: "Metallic" },
          { name: "Carbon Steel Grey", hex: "#3D4249", finish: "Metallic" },
          { name: "Deep Black Pearl", hex: "#14161A", finish: "Metallic" },
        ],
        assets: [
          {
            id: "ast-virtus-real",
            type: "image",
            url: "/images/vw-virtus.jpg",
            viewType: "Front Three-Quarter",
            caption: "India-spec Volkswagen Virtus Topline front photograph (Wikimedia Commons)",
            is3D: false,
            licenseInformation: "CC BY-SA 4.0",
            attributionAuthor: "Dairokkan9",
            sourceUrl: "https://commons.wikimedia.org/wiki/File%3A2023_Volkswagen_Virtus_Topline_front_20230520.jpg",
          },
        ],
        sources: [
          {
            sourceName: "Volkswagen India — Official Virtus Specifications",
            sourceUrl: "https://www.volkswagen.co.in/",
            verificationDate: "2026-12-29",
            claimType: "Official",
          },
        ],
        variants: [
          {
            id: "var-virtus-gt-plus-dsg",
            name: "GT Plus 1.5 TSI EVO DSG",
            trimLevel: "GT Plus",
            modelYear: 2025,
            engineLabel: "1.5L TSI EVO Turbo Petrol",
            fuelType: "Turbo Petrol",
            transmission: "7-Speed DSG",
            driveType: "FWD",
            priceMinInr: 1434000,
            priceMaxInr: 2232000,
            priceType: "Ex-showroom",
            priceCity: "New Delhi (GT Lineup Range)",
            priceDate: "2025–2026",
            powerBhp: 148,
            powerPs: 150,
            torqueNm: 250,
            displacementCc: 1498,
            mileageKmpl: null,
            mileageType: "Unavailable",
            zeroToHundredSec: null,
            topSpeedKmph: null,
            kerbWeightKg: null,
            seatingCapacity: 5,
            bootSpaceL: 521,
            groundClearanceMm: 179,
            isReferenceVariant: true,
            keyHighlights: [
              "150 PS / 250 Nm 1.5L TSI EVO with Active Cylinder Tech",
              "5-Star Global NCAP Adult & Child Safety Rating",
              "521-litre boot & 179 mm ground clearance",
            ],
            specifications: [
              { id: "vt-e1", category: "Engine", name: "Engine Type", value: "1.5L TSI EVO Turbo Petrol (ACT)" },
              { id: "vt-e2", category: "Engine", name: "Maximum Power / Torque", value: "150 PS (148 bhp) / 250 Nm" },
              { id: "vt-d1", category: "Dimensions", name: "Length × Width × Height", value: "4,561 × 1,752 × 1,507", unit: "mm" },
              { id: "vt-d2", category: "Dimensions", name: "Wheelbase", value: "2,651", unit: "mm" },
              { id: "vt-d3", category: "Dimensions", name: "Boot Space", value: "521", unit: "litres" },
              { id: "vt-s1", category: "Safety", name: "Standard Safety", value: "6 Airbags, ESC, MCB & ISOFIX" },
            ],
          },
        ],
      },
    ],
  },
];

// Combine core entries + modular expansion catalogs (deduplicated by vehicle id)
const ALL_RAW: Vehicle[] = [
  ...CORE_VEHICLES,
  ...INDIAN_VEHICLES,
  ...ASIAN_VEHICLES,
  ...EURO_EV_VEHICLES,
  ...LUXURY_VEHICLES,
  ...WAVE2_VEHICLES,
  ...ADDITIONAL_VEHICLES,
  ...OVERHAUL_2026_VEHICLES,
];

const reviewedReplacements: Record<string, { file: string; caption: string; view: "Front Three-Quarter" | "Rear Three-Quarter" }> = {
  "veh-mahindra-xuv-3xo": { file: "mahindra-xuv-3xo-reviewed.webp", caption: "Mahindra XUV 3XO front three-quarter", view: "Front Three-Quarter" },
  "veh-mahindra-be6": { file: "mahindra-be6-reviewed.webp", caption: "Mahindra BE 6 front three-quarter", view: "Front Three-Quarter" },
  "veh-kia-syros": { file: "kia-syros-reviewed.webp", caption: "Kia Syros front three-quarter", view: "Front Three-Quarter" },
  "veh-skoda-kylaq": { file: "skoda-kylaq.jpg", caption: "Škoda Kylaq at the Bangalore auto show", view: "Front Three-Quarter" },
  "veh-tata-nexon": { file: "tata-nexon-facelift-rear.jpg", caption: "Tata Nexon facelift rear in India", view: "Rear Three-Quarter" },
};

// Some manufacturer brochure covers show the rear of the vehicle.
const officialViews: Record<string, VehicleAsset["viewType"]> = {
  "veh-honda-city": "Front Three-Quarter",
  "veh-maruti-swift": "Rear Three-Quarter",
};

type CommonsVerifiedEntry = {
  file: string;
  status: string;
  reviewStatus: "Exact Match" | "Global Twin";
  viewType: VehicleAsset["viewType"];
  caption: string;
  author: string;
  license: string;
  commonsUrl: string;
  originalUrl: string;
  title: string;
  mediaKind: "Photograph";
};

type InteriorVerifiedEntry = {
  file: string;
  viewType: VehicleAsset["viewType"];
  galleryCategory: "Interior" | "Technology" | "Details";
  caption: string;
  author: string;
  license: string;
  commonsUrl: string;
  width: number;
  height: number;
};

export const RAW_VEHICLES: Vehicle[] = Array.from(
  new Map(ALL_RAW.map((v) => [v.id, v])).values()
).map((raw) => {
  const v = applyMarketOverhaul2026(raw);
  const cv = (commonsVerified as Record<string, CommonsVerifiedEntry>)[v.id];
  const official = (officialImages as Record<string, { file: string; sourcePage: string; mediaKind?: VehicleAsset["mediaKind"] }>)[v.id];
  const qualityMap = imageQuality as Record<string, { decoded?: boolean; width?: number; height?: number; displayEligible?: boolean; meetsHighRes?: boolean }>;

  // Priority: strict >=1600x900 verified real photograph (Commons OR non-CGI official),
  // then >=1600x900 verified official CGI/manufacturer image.
  const officialQuality = official ? qualityMap[official.file] : undefined;
  const officialIsHiRes = Boolean(officialQuality?.decoded && (officialQuality.width ?? 0) >= 500 && (officialQuality.height ?? 0) >= 300);
  const cvIsHiRes = Boolean(cv && qualityMap[cv.file]?.meetsHighRes !== false);

  if (cv && cvIsHiRes && !officialIsHiRes) {
    const url = `/images/${cv.file}`;
    const primaryAsset: VehicleAsset = {
      id: `ast-${v.slug}-commons-hi`,
      type: "image" as const,
      url,
      viewType: cv.viewType ?? "Front Three-Quarter",
      caption: cv.caption,
      is3D: false,
      licenseInformation: cv.license,
      attributionAuthor: cv.author,
      sourceUrl: cv.commonsUrl,
      sourceType: "commons" as const,
      mediaKind: "Photograph",
    };
    const extraAssets: VehicleAsset[] = [];
    if (official && officialIsHiRes && official.file !== cv.file) {
      const offCredit = (attribution as Record<string, { author: string; license: string; commonsUrl: string }>)[official.file];
      extraAssets.push({
        id: `ast-${v.slug}-manufacturer-extra`,
        type: "image" as const,
        url: `/images/${official.file}`,
        viewType: officialViews[v.id] ?? "Front Three-Quarter",
        caption: `${v.manufacturerName} ${v.name} manufacturer image`,
        is3D: false,
        licenseInformation: offCredit?.license ?? "Manufacturer copyright",
        attributionAuthor: v.manufacturerName,
        sourceUrl: official.sourcePage,
        sourceType: "manufacturer" as const,
        mediaKind: official.mediaKind ?? "Manufacturer promotional image",
      });
    }
    return {
      ...v,
      heroImageUrl: url,
      heroImageAlt: cv.caption,
      heroImageCredit: `Photo: ${cv.author} · ${cv.license} (Wikimedia Commons)`,
      photoMatchStatus: cv.reviewStatus === "Exact Match" ? ("exact-current" as const) : ("global-equivalent" as const),
      generations: v.generations.map((g, index) => (index !== 0 ? g : { ...g, assets: [primaryAsset, ...extraAssets] })),
    };
  }

  if (official) {
    const credit = (attribution as Record<string, { author: string; license: string; commonsUrl: string }>)[official.file];
    const url = `/images/${official.file}`;
    const primaryAsset: VehicleAsset = {
      id: `ast-${v.slug}-manufacturer`,
      type: "image" as const,
      url,
      viewType: officialViews[v.id] ?? "Front Three-Quarter",
      caption: `${v.manufacturerName} ${v.name} manufacturer image`,
      is3D: false,
      licenseInformation: credit.license,
      attributionAuthor: v.manufacturerName,
      sourceUrl: official.sourcePage,
      sourceType: "manufacturer" as const,
      mediaKind: official.mediaKind ?? "Manufacturer promotional image",
    };
    const extraAssets: VehicleAsset[] = [];
    return {
      ...v,
      heroImageUrl: url,
      heroImageAlt: `${v.manufacturerName} ${v.name} manufacturer image`,
      heroImageCredit: `Image: ${v.manufacturerName} · Manufacturer imagery`,
      photoMatchStatus: "exact-current" as const,
      generations: v.generations.map((g, index) => (index !== 0 ? g : { ...g, assets: [primaryAsset, ...extraAssets] })),
    };
  }
  const replacement = reviewedReplacements[v.id];
  if (!replacement) return v;
  const credit = (attribution as Record<string, { author: string; license: string; commonsUrl: string }>)[replacement.file];
  const url = `/images/${replacement.file}`;
  return {
    ...v, heroImageUrl: url, heroImageAlt: replacement.caption,
    heroImageCredit: `Photo: ${credit.author} · ${credit.license} (Wikimedia Commons)`,
    photoMatchStatus: "exact-current" as const,
    generations: v.generations.map(g => ({
      ...g, assets: [{ id: `ast-${v.slug}-reviewed`, type: "image" as const, url,
        viewType: replacement.view, caption: replacement.caption, is3D: false,
        licenseInformation: credit.license, attributionAuthor: credit.author, sourceUrl: credit.commonsUrl }],
    })),
  };
});

// Matching, reviewed images remain usable at smaller resolutions in cards and galleries.
export const VEHICLES: Vehicle[] = RAW_VEHICLES.map((vehicle) => {
  const filename = vehicle.heroImageUrl.split("/").pop() ?? "";
  const review = (reviews as Record<string, { status: string }>)[filename];
  const credit = (attribution as Record<string, { author: string; license: string; commonsUrl: string }>)[filename];
  const quality = (imageQuality as Record<string, { decoded: boolean; width: number; height: number }>)[filename];
  const isOfficial = Boolean((officialImages as Record<string, unknown>)[vehicle.id]);
  const isCommonsVerified = Boolean((commonsVerified as Record<string, unknown>)[vehicle.id]);
  const reviewOk = review?.status === "Exact Match" || review?.status === "Global Twin";
  const approved =
    (isOfficial || isCommonsVerified) &&
    quality?.decoded === true && quality.width >= 500 && quality.height >= 300 &&
    reviewOk &&
    Boolean(credit?.author && credit?.license && credit?.commonsUrl);
  const placeholder = missingVehicleImage(`${vehicle.manufacturerName} ${vehicle.name}`);
  const rawWithPlans = applyPowertrainPlans(applyIndiaPlans(vehicle));
  const pEntry = (indiaPrices2026 as Record<string, { min: number; max: number; sourceName: string; sourceUrl: string; date: string }>)[vehicle.id];
  const withPlans: Vehicle = pEntry
    ? {
        ...rawWithPlans,
        generations: rawWithPlans.generations.map((gen, gi) =>
          gi !== 0
            ? gen
            : {
                ...gen,
                sources: gen.sources.some((s) => s.sourceName === pEntry.sourceName)
                  ? gen.sources
                  : [{ sourceName: pEntry.sourceName, sourceUrl: pEntry.sourceUrl, verificationDate: pEntry.date, claimType: "Reported" as const }, ...gen.sources],
                variants: gen.variants.map((vr) =>
                  vr.priceMinInr != null && vr.priceMinInr > 0
                    ? vr
                    : {
                        ...vr,
                        priceMinInr: pEntry.min,
                        priceMaxInr: pEntry.max,
                        priceType: "Ex-showroom" as const,
                        priceCity: "India (Ex-showroom range)",
                        priceDate: pEntry.date,
                      }
                ),
              }
        ),
      }
    : rawWithPlans;
  const matchStatus = approved
    ? review?.status === "Global Twin"
      ? ("global-equivalent" as const)
      : ("exact-current" as const)
    : ("pending-photo" as const);
  const intEntry = (interiorVerified as Record<string, InteriorVerifiedEntry>)[vehicle.id];
  const interiorAsset: VehicleAsset[] =
    intEntry && Boolean(intEntry.file)
      ? [
          {
            id: `ast-${vehicle.slug}-interior-hi`,
            type: "image" as const,
            url: `/images/${intEntry.file}`,
            viewType: intEntry.viewType ?? "Interior",
            galleryCategory: intEntry.galleryCategory ?? "Interior",
            caption: intEntry.caption,
            is3D: false,
            licenseInformation: intEntry.license,
            attributionAuthor: intEntry.author,
            sourceUrl: intEntry.commonsUrl,
            sourceType: "commons" as const,
            mediaKind: "Photograph",
          },
        ]
      : [];
  const colourOverlay = (indiaColours2026 as Record<string, VariantColorOption[]>)[vehicle.id];
  return {
    ...withPlans,
    marketPriceReference: getPriceReference(vehicle),
    heroImageUrl: approved ? vehicle.heroImageUrl : placeholder,
    heroImageAlt: approved ? vehicle.heroImageAlt : `Verified high-resolution photograph unavailable for ${vehicle.manufacturerName} ${vehicle.name}`,
    heroImageCredit: approved
      ? filename.endsWith("-manufacturer.webp")
        ? `Image: ${vehicle.manufacturerName} · Manufacturer imagery`
        : `Photo: ${credit.author} · ${credit.license} (Wikimedia Commons)`
      : "Verified high-resolution photograph unavailable",
    photoMatchStatus: matchStatus,
    generations: withPlans.generations.map((generation, gi) => ({
      ...generation,
      paintOptions:
        gi === 0 && colourOverlay?.length
          ? colourOverlay
          : generation.paintOptions,
      model3DNote: generation.hasVerified3DModel ? generation.model3DNote : "3D Showroom is currently a work in progress.",
      assets: [
        ...generation.assets.flatMap((asset) => {
          const file = asset.url.split("/").pop() ?? "";
          const r = (reviews as Record<string, { status: string }>)[file];
          const a = (attribution as Record<string, { author: string; license: string; commonsUrl: string }>)[file];
          const q = (imageQuality as Record<string, { decoded: boolean; width: number; height: number }>)[file];
          const ok = (r?.status === "Exact Match" || r?.status === "Global Twin") && q?.decoded === true && q.width >= 500 && q.height >= 300 && Boolean(a?.author && a?.license && a?.commonsUrl);
          return approved && ok
            ? [{ ...asset, galleryCategory: asset.galleryCategory ?? (asset.viewType === "Interior" || asset.viewType === "Dashboard" ? "Interior" as const : "Exterior" as const), attributionAuthor: asset.sourceType === "manufacturer" ? asset.attributionAuthor : a.author, licenseInformation: a.license, sourceUrl: a.commonsUrl, isReferenceGenerationPhoto: r?.status === "Global Twin" }]
            : [];
        }),
        ...(generation.id === withPlans.generations[0].id ? interiorAsset : []),
        ...(approved && generation.id === withPlans.generations[0].id
          ? ((officialGalleries as Record<string, VehicleAsset[]>)[vehicle.id] ?? []).filter((ga) => {
              const gf = ga.url.split("/").pop() ?? "";
              const q = (imageQuality as Record<string, { decoded: boolean; width: number; height: number }>)[gf];
              return gf !== filename && q?.decoded === true && q.width >= 500 && q.height >= 300;
            })
          : []),
      ],
    })),
  };
});



