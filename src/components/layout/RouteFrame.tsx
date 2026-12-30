"use client";
import { usePathname } from "next/navigation";

export function RouteFrame({ children }: { children: React.ReactNode }) {
 const path = usePathname();
 if (path === "/") return <main className="home-frame">{children}</main>;
 return <div className="archive-inner" data-route={path.startsWith("/showroom") ? "showroom" : undefined}>
    <div key={path} className="route-content">{children}</div>
  </div>;
}
