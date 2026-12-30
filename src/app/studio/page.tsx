import type { Metadata } from "next";
import { PremiumStudio } from "@/components/studio/PremiumStudio";

export const metadata: Metadata = { title: "Instagram Creative Studio", description: "Create source-linked automotive editorial posts and export Instagram artwork." };
export default function StudioPage() {
  return <PremiumStudio/>;
}
