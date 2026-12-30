"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, X } from "lucide-react";
import { useArchiveStore } from "@/store/archive-store";

const links = [
 ["Discover", "/"], ["Manufacturers", "/manufacturers"], ["Explore Cars", "/explore"],
 ["3D Showroom", "/showroom"], ["Compare", "/compare"], ["Launches", "/launches"], ["Creative Studio", "/studio"],
];

export function SiteHeader() {
 const path = usePathname();
 const [open, setOpen] = useState(false);
 const search = useArchiveStore(s => s.setSearchOpen);
 const [mounted, setMounted] = useState(false);
 const count = useArchiveStore(s => s.favourites.length);
 useEffect(() => setMounted(true), []);
 useEffect(() => setOpen(false), [path]);
 useEffect(() => {
 const handler = (e: KeyboardEvent) => {
 if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); search(true); }
 if (e.key === "Escape") setOpen(false);
    };
 window.addEventListener("keydown", handler);
 return () => window.removeEventListener("keydown", handler);
  }, [search]);
 const active = (href: string) => href === "/" ? path === "/" : path.startsWith(href);
 return <header className="archive-header">
    <div className="archive-header-inner">
      <Link href="/" className="archive-brand" aria-label="Indian Auto Archive home">
        <span className="brand-symbol" aria-hidden="true"><b/><b/><b/></span>
        <span>Indian Auto <strong>Archive</strong></span>
      </Link>
      <nav className="archive-nav" aria-label="Main navigation">
        {links.map(([label, href]) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>{label}</Link>)}
      </nav>
      <div className="archive-tools">
        <button onClick={() => search(true)} aria-label="Open search"><Search size={19}/><span>Search</span></button>
        <Link href="/favourites" aria-label={"Favourites" + (mounted && count ? ", " + count + " saved" : "")}><Heart size={19}/></Link>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </div>
    {open && <nav className="archive-mobile-nav" aria-label="Mobile navigation">
      {links.map(([label, href]) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      <Link href="/favourites" onClick={() => setOpen(false)}>Favourites</Link>
    </nav>}
  </header>;
}
