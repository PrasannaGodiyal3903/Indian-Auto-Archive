import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RouteFrame } from "@/components/layout/RouteFrame";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GlobalSearchOverlay } from "@/components/search/GlobalSearchOverlay";

export const metadata: Metadata = {
 title: {
 default: "Indian Auto Archive — Cars, Specifications & 3D Showroom",
 template: "%s | Indian Auto Archive",
  },
 description:
    "An editorial automotive archive documenting passenger cars and SUVs currently sold in India — specifications, variant explorers, photography, comparisons, and an interactive 3D showroom.",
 keywords: [
    "Indian cars",
    "Indian Auto Archive",
    "car specifications India",
    "SUVs in India",
    "electric cars India",
    "3D car showroom",
    "car comparison India",
 ],
};

export const viewport: Viewport = {
 themeColor: "#f7f5f0",
 width: "device-width",
 initialScale: 1,
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
 rel="preconnect"
 href="https://fonts.gstatic.com"
 crossOrigin="anonymous"
 />
        <link
 href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
 rel="stylesheet"
 />
      </head>
      <body className="font-sans bg-[#f7f5f0] text-[#24251f] min-h-screen flex flex-col">
        <SiteHeader />
        <GlobalSearchOverlay />
        <RouteFrame>{children}</RouteFrame>
        <SiteFooter />
      </body>
    </html>
  );
}
