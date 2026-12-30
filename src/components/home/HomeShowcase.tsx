"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Box } from "lucide-react";
import { useEffect, useState } from "react";
import { MANUFACTURERS, VEHICLES, MARKET_LAUNCHES, getPrimaryVariant, getVehicleHref } from "@/data";
import { coverStories, editorialVehicle } from "@/data/editorial-collection";
import { cardThumbUrl } from "@/lib/utils";
import type { Vehicle } from "@/types/archive";

function powerLabel(vehicle: Vehicle) {
 const variant = getPrimaryVariant(vehicle);
 return variant.powerPs ? variant.powerPs + " PS" : variant.powerBhp ? variant.powerBhp + " bhp" : null;
}

function EditorialTile({ vehicle, number, className = "" }: { vehicle: Vehicle; number?: string; className?: string }) {
 return (
    <Link href={getVehicleHref(vehicle)} className={"journal-tile " + className}>
      <div className="journal-tile-image"><img src={cardThumbUrl(vehicle.heroImageUrl)} alt={vehicle.heroImageAlt} loading="lazy" decoding="async" /></div>
      <div className="journal-tile-caption">
        <div><span className="journal-kicker">{number ? number + " / " : ""}{vehicle.manufacturerName}</span><h3>{vehicle.name}</h3></div>
        <ArrowUpRight size={21} strokeWidth={1.5} />
      </div>
    </Link>
  );
}

export function HomeShowcase() {
 const reducedMotion = useReducedMotion();
 const [index, setIndex] = useState(0);
 const [playing, setPlaying] = useState(true);
 const [failed, setFailed] = useState<string[]>([]);
 const stories = coverStories.filter(s => !failed.includes(s.id));
 const current = stories[index % Math.max(stories.length, 1)];
 const count = stories.length;
 const move = (direction: number) => setIndex(i => (i + direction + count) % count);

 useEffect(() => {
 if (!current || count < 2) return;
 const next = stories[(index + 1) % count];
 if (next) { const image = new Image(); image.src = next.vehicle.heroImageUrl; }
  }, [index, count, current?.id]); // Preload only the next cover.

 useEffect(() => {
 if (!playing || reducedMotion || count < 2) return;
 const timer = window.setInterval(() => setIndex(i => (i + 1) % count), 8000);
 return () => window.clearInterval(timer);
  }, [playing, reducedMotion, count, index]);

 const featureIds = ["veh-byd-sealion7", "veh-mahindra-thar-roxx", "veh-audi-rsq8", "veh-bmw-m2"];
 const features = featureIds.flatMap(id => { const v = editorialVehicle(id); return v ? [v] : []; });
 const electric = VEHICLES.filter(v => (v.status === "Active" || v.status === "Newly Launched") &&
 !v.heroImageUrl.startsWith("data:") &&
 v.generations[0].variants.some(x => x.fuelType === "Electric"))
    .filter(v => ["veh-kia-ev6","veh-kia-ev9","veh-byd-seal","veh-mahindra-xev-9e","veh-hyundai-creta-electric","veh-bmw-i7","veh-mg-cyberster","veh-volvo-ex30","veh-mercedes-benz-glc-electric"].includes(v.id))
    .slice(0, 6);
 const categories = [
    { title: "Hatchbacks", body: "Hatchback", ids: ["veh-tata-altroz","veh-maruti-swift"] },
    { title: "Sedans", body: "Sedan", ids: ["veh-vw-virtus","veh-honda-city","veh-skoda-slavia"] },
    { title: "SUVs", body: "SUV", ids: ["veh-toyota-fortuner","veh-mahindra-thar-roxx","veh-tata-sierra"] },
    { title: "Electric", body: "Electric Vehicle", ids: ["veh-byd-sealion7","veh-kia-ev6"] },
 ];
 const launches = MARKET_LAUNCHES.slice(0, 6);

 return (
    <div className="journal">
      <section className="journal-cover" aria-label="Featured vehicles">
        <div className="journal-masthead">
          <div><span className="journal-kicker"><i /> The Indian motor index</span><span className="masthead-divider" /><span className="masthead-sub">Cover stories</span></div>
          <a href="#landscape" className="masthead-scroll">Explore the issue <ArrowDown size={15} /></a>
        </div>
        <div className="cover-stage">
          {current && <AnimatePresence initial={false}>
            <motion.img key={current.id} src={current.vehicle.heroImageUrl} alt={current.vehicle.heroImageAlt}
 className="cover-image" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
 transition={{duration: reducedMotion ? 0 : 0.65}}
 onError={() => { setFailed(f => [...f, current.id]); setIndex(0); }} />
          </AnimatePresence>}
          {!current && <div className="cover-empty">Cover imagery unavailable</div>}
          <span className="cover-index">IAA / {String(index + 1).padStart(2,"0")}</span>
        </div>
        <div className="cover-caption">
          <div className="cover-copy">
            <AnimatePresence mode="wait" initial={false}>
              {current && <motion.div key={current.id} initial={{opacity:0,y:reducedMotion?0:5}} animate={{opacity:1,y:0}}
 exit={{opacity:0}} transition={{duration:0.22}}>
                <p className="journal-kicker">{current.vehicle.manufacturerName} / {current.vehicle.generations[0].modelYear}</p>
                <h1>{current.vehicle.name}</h1>
                <p className="cover-description">{current.line}</p>
              </motion.div>}
            </AnimatePresence>
          </div>
          {current && <div className="cover-actions">
            <div className="cover-specs">
              {powerLabel(current.vehicle) && <span>{powerLabel(current.vehicle)}</span>}
              <span>{getPrimaryVariant(current.vehicle).fuelType}</span>
              {current.priceLabel && current.priceSource && <a href={current.priceSource} target="_blank" rel="noopener noreferrer" title="Manufacturer price reference">{current.priceLabel}</a>}
            </div>
            <Link className="journal-link" href={getVehicleHref(current.vehicle)}>Explore vehicle <ArrowUpRight size={17} /></Link>
          </div>}
          <div className="cover-controls">
            <span className="cover-count">{String(index + 1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
            <div className="cover-buttons">
              <button aria-label="Previous cover" disabled={count < 2} onClick={() => move(-1)}><ArrowLeft size={18}/></button>
              <button aria-label={playing && !reducedMotion ? "Pause automatic rotation" : "Play automatic rotation"} disabled={!!reducedMotion || count < 2} onClick={() => setPlaying(p => !p)}>{playing && !reducedMotion ? <Pause size={15}/> : <Play size={15}/>}</button>
              <button aria-label="Next cover" disabled={count < 2} onClick={() => move(1)}><ArrowRight size={18}/></button>
            </div>
          </div>
        </div>
        <div className="cover-credit">Manufacturer imagery · {current?.vehicle.manufacturerName ?? "Archive"}</div>
      </section>

      <section id="landscape" className="journal-section landscape">
        <div className="journal-section-heading"><div><p className="journal-kicker"><i /> 01 / The landscape</p>
          <h2>India on wheels.</h2></div><p>Explore the shapes and technologies defining the Indian road.</p></div>
        <div className="landscape-grid">
          {categories.map(c => { const v = c.ids.map(editorialVehicle).find(Boolean) ??
            VEHICLES.find(x => (x.status === "Active" || x.status === "Newly Launched") && x.bodyType === c.body && !x.heroImageUrl.startsWith("data:"));
            return <Link key={c.title} href={"/explore?bodyType=" + encodeURIComponent(c.body)} className="landscape-tile">
            <div className="landscape-tile-image">{v && <img src={cardThumbUrl(v.heroImageUrl)} alt={v.heroImageAlt} loading="lazy" decoding="async"/>}</div>
            <span>{c.title} <ArrowUpRight size={17}/></span>
          </Link>; })}
        </div>
      </section>

      <section className="journal-section feature-section">
        <div className="journal-section-heading"><div><p className="journal-kicker"><i /> 02 / The selection</p><h2>In focus.</h2></div>
          <Link className="journal-link" href="/explore">View the catalog <ArrowUpRight size={17}/></Link></div>
        <div className="feature-grid">{features.map((v,i) => <EditorialTile key={v.id} vehicle={v} number={String(i+1).padStart(2,"0")} />)}</div>
      </section>

      <section className="journal-section electric-section">
        <div className="journal-section-heading"><div><p className="journal-kicker"><i /> 03 / Electric mobility</p><h2>The electric chapter.</h2></div>
          <Link className="journal-link" href="/explore?bodyType=Electric%20Vehicle">Explore EVs <ArrowUpRight size={17}/></Link></div>
        <div className="electric-grid">{electric.map(v => { const variant = getPrimaryVariant(v);
 const battery = variant.specifications.find(s => /battery capacity/i.test(s.name));
 const charging = variant.specifications.find(s => /charging/i.test(s.name));
 return <div key={v.id}><EditorialTile vehicle={v}/><p className="electric-data">
            {battery ? battery.value + " · " : ""}{variant.mileageType === "Range (ARAI)" ? variant.mileageKmpl : powerLabel(v) ?? "Electric powertrain"}
            {charging && <> · {charging.value}</>}
          </p></div>;
        })}</div>
      </section>

      <section className="journal-section marques-section">
        <div className="journal-section-heading"><div><p className="journal-kicker"><i /> 04 / The manufacturers</p><h2>Meet the marques.</h2></div>
          <Link className="journal-link" href="/manufacturers">Manufacturer directory <ArrowUpRight size={17}/></Link></div>
        <div className="marques-grid">{MANUFACTURERS.filter(m => m.activeInIndia).map(m => <Link key={m.id} href={"/manufacturers/" + m.slug}>{m.name}<ArrowUpRight size={15}/></Link>)}</div>
      </section>

      <section className="journal-section">
        <div className="journal-section-heading"><div><p className="journal-kicker"><i /> 05 / Launch tracker</p><h2>Recent launches &amp; milestones.</h2></div>
          <Link className="journal-link" href="/launches">Open launch tracker <ArrowUpRight size={17}/></Link></div>
        <div className="launch-list">{launches.map(l => { const v = VEHICLES.find(x => x.manufacturerSlug === l.manufacturerSlug && x.slug === l.vehicleSlug);
          return <div key={l.id}><span>{l.launchDate ?? l.expectedLaunchDate ?? l.announcementDate ?? "2026"}</span><strong>{v ? <Link href={getVehicleHref(v)}>{l.manufacturer} {l.modelName}</Link> : `${l.manufacturer} ${l.modelName}`}</strong><p>{l.summary} {l.startingPriceLabel ? `(${l.startingPriceLabel})` : ""}</p></div>;
        })}</div>
      </section>

      <section className="journal-section showroom-band">
        <div><p className="journal-kicker"><i /> 06 / Workshop</p><h2>3D showroom is warming up.</h2>
          <p>We paused the 3D bay while sourcing accurate, properly licensed 3D models. Browse our real exterior &amp; interior photography, specs, and live launch tracker meanwhile.</p>
          <Link className="journal-link" href="/showroom"><Box size={17}/> Check status <ArrowUpRight size={17}/></Link>
        </div>
        <div className="showroom-mark" aria-hidden="true">
          <svg viewBox="0 0 460 240" fill="none" stroke="currentColor" strokeWidth="2">
            <ellipse cx="230" cy="194" rx="205" ry="32"/><path d="M25 194v10c0 18 92 32 205 32s205-14 205-32v-10"/>
            <path d="M65 155l14-25 52-12 39-39 92-10 66 35 62 17 21 24-7 20-41 8-15-1M125 180l-43-5-17-10v-10z"/>
            <path d="M132 118l43-32 83-9 60 30-84 8-102 3zM234 115l-4-34M79 130l76 4 80-19 86-8M154 134l-12 24M328 102l-12 20 67 13 22 14"/>
            <ellipse cx="128" cy="169" rx="21" ry="25"/><ellipse cx="128" cy="169" rx="10" ry="14"/>
            <ellipse cx="345" cy="167" rx="21" ry="25"/><ellipse cx="345" cy="167" rx="10" ry="14"/>
            <path d="M15 48h55M15 48v35M445 48h-55M445 48v35" strokeDasharray="5 5"/>
          </svg>
        </div>
      </section>

      <section className="journal-section final-band"><p className="journal-kicker"><i /> The complete archive</p>
        <h2>Find your next discovery.</h2><Link className="journal-link" href="/explore">Browse all vehicles <ArrowRight size={18}/></Link>
      </section>
    </div>
  );
}

