import { CompareStudio } from "@/components/compare/CompareStudio";
import type { Metadata } from "next";

export const metadata: Metadata = {
 title: "Compare Studio",
 description: "Side-by-side Indian car comparison studio with difference highlighting and performance charts.",
};

export default function ComparePage() {
 return <CompareStudio />;
}
