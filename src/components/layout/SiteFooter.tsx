import Link from "next/link";
export function SiteFooter() {
 return <footer className="archive-footer">
    <div className="footer-top">
      <div><div className="footer-brand">Indian Auto Archive</div><p>An independent index of the Indian automotive landscape.</p></div>
      <div><h2>Discover</h2><Link href="/explore">Explore cars</Link><Link href="/manufacturers">Manufacturers</Link><Link href="/history">Launch timeline</Link></div>
      <div><h2>Tools</h2><Link href="/compare">Compare vehicles</Link><Link href="/showroom">3D showroom</Link><Link href="/favourites">Favourites</Link><Link href="/studio">Creative Studio</Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Indian Auto Archive</span><span>Manufacturer imagery · Sources on vehicle pages</span></div>
  </footer>;
}
