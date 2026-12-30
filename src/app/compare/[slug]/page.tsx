import { CompareStudio } from "@/components/compare/CompareStudio";
import type { Metadata } from "next";

interface PageProps {
 params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
 const { slug } = await params;
 const label = slug.split("-vs-").map((s) => s.replace(/-/g, " ").toUpperCase()).join(" vs ");
 return {
 title: `Compare: ${label}`,
 description: `Side-by-side specification comparison for ${label} on Indian Auto Archive.`,
  };
}

export default async function CompareSlugPage({ params }: PageProps) {
 const { slug } = await params;
 const slugs = slug.split("-vs-").filter(Boolean);
 return <CompareStudio initialSlugs={slugs} />;
}
