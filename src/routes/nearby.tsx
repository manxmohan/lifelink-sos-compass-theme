import { createFileRoute } from "@tanstack/react-router";
import { Ambulance, Building2, Clock, Flame, Hospital, Phone, Pill, Shield } from "lucide-react";
import { useState } from "react";
import { DemoNotice, PageHeader } from "@/components/PageHeader";
import { nearbyFacilities, type Facility } from "@/lib/sample-data";

export const Route = createFileRoute("/nearby")({
  head: () => ({
    meta: [
      { title: "Nearby Help — Life Link" },
      { name: "description", content: "Find nearby hospitals, ambulances, police and fire stations with Life Link." },
      { property: "og:title", content: "Nearby Help — Life Link" },
      { property: "og:description", content: "Find nearby hospitals, ambulances, police and fire stations with Life Link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NearbyPage,
});

const icons = { Hospital, Ambulance, Police: Shield, "Fire Station": Flame, Pharmacy: Pill } as const;
const filters = ["All", "Hospital", "Ambulance", "Police", "Fire Station", "Pharmacy"] as const;

function NearbyPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [called, setCalled] = useState<string | null>(null);
  const list = nearbyFacilities.filter((f) => filter === "All" || f.type === filter).sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <>
      <PageHeader icon={<Building2 className="h-3.5 w-3.5" />} eyebrow="Nearby Help" title="Help around you" text="Sample emergency facilities near your location, sorted by distance." />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}>
              {f}
            </button>
          ))}
        </div>
        {/* Keyed by filter so the list re-plays its entrance when the filter changes. */}
        <div key={filter} data-stagger className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map((f: Facility) => {
            const Icon = icons[f.type];
            return (
              <div key={f.name} className="rounded-3xl border border-border bg-card p-6 shadow-card">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="h-6 w-6" /></span>
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{f.type}</p>
                    <h3 className="text-lg font-semibold">{f.name}</h3>
                    <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{f.distanceKm} km</span><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{f.etaMin} min</span>
                      {f.open24h && <span className="rounded-full bg-success/15 px-2 text-success">24/7</span>}
                    </p>
                  </div>
                </div>
                <button onClick={() => setCalled(f.name)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90">
                  <Phone className="h-4 w-4" /> Call {f.phone} (demo)
                </button>
                {called === f.name && <p className="mt-3 text-center text-sm text-accent-foreground">Demo only — no call was placed.</p>}
              </div>
            );
          })}
        </div>
      </section>
      <DemoNotice />
    </>
  );
}
