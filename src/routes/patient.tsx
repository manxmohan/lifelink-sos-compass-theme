import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Droplet, FileText, Phone, Pill, RotateCcw, Stethoscope, User } from "lucide-react";
import { useEffect, useState } from "react";
import { HandoffSummary } from "@/components/HandoffSummary";
import { findPatient, type Patient } from "@/lib/patient-store";

export const Route = createFileRoute("/patient")({
  head: () => ({
    meta: [
      { title: "Patient Information — Life Link" },
      { name: "description", content: "Emergency medical card retrieved from a Life Link Medical QR." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Patient Information — Life Link" },
      { property: "og:description", content: "Emergency medical card retrieved from a Life Link Medical QR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PatientPage,
});

function List({ items, danger }: { items: string[]; danger?: boolean }) {
  if (items.length === 0) return <p className="mt-2 text-muted-foreground">None known</p>;
  return <ul className="mt-2 flex flex-wrap gap-2">{items.map((i) => <li key={i} className={`rounded-full px-3 py-1 font-medium transition-transform hover:scale-105 ${danger ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>{i}</li>)}</ul>;
}

function PatientPage() {
  const [p, setP] = useState<Patient | null | undefined>(undefined);
  useEffect(() => {
    const id = sessionStorage.getItem("lifelink-scanned");
    setP(id ? findPatient(id) ?? null : null);
  }, []);

  const call = (name: string, phone: string) => {
    if (confirm(`Call ${name} at ${phone}?`)) window.location.href = `tel:${phone.replace(/[^\d+]/g, "")}`;
  };

  const nav = (
    <div className="flex flex-wrap gap-3">
      <Link to="/rescuer" className="flex items-center gap-2 rounded-full border-2 border-foreground/70 px-5 py-2.5 text-sm font-medium text-foreground hover:bg-foreground/10 dark:border-border dark:bg-card dark:hover:border-emergency/50 dark:hover:bg-muted"><ArrowLeft className="h-4 w-4" /> Back to dashboard</Link>
      <Link to="/scan" className="flex items-center gap-2 rounded-full bg-emergency px-5 py-2.5 text-sm font-medium text-emergency-foreground hover:opacity-90"><RotateCcw className="h-4 w-4" /> Rescan</Link>
    </div>
  );

  if (p === undefined) return <section className="min-h-screen bg-hero dark:bg-emergency-grid" />;
  if (p === null) return (
    <section className="min-h-screen bg-hero px-4 py-16 text-center text-foreground dark:bg-emergency-grid">
      <h1 className="text-2xl font-bold">No patient scanned yet</h1>
      <p className="mt-2 text-muted-foreground">Scan a Life Link Medical QR to see patient information.</p>
      <div className="mt-6 flex justify-center">{nav}</div>
    </section>
  );

  return (
    <section className="min-h-screen bg-hero px-4 py-8 dark:bg-emergency-grid">
      <div className="mx-auto max-w-3xl animate-fade-up">
        <div className="text-foreground">{nav}</div>
        <div className="mt-6 overflow-hidden rounded-3xl bg-card text-card-foreground shadow-card dark:ring-1 dark:ring-emergency/35">
          <div className="flex items-center justify-between gap-4 bg-emergency px-6 py-4 text-emergency-foreground">
            <p className="font-display text-sm font-bold tracking-widest">EMERGENCY MEDICAL CARD</p>
            <p className="text-xs opacity-80">ID {p.id}</p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Patient information</p>
              <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold"><User className="h-7 w-7 text-primary" /> {p.name}</h1>
              <p className="mt-1 text-lg text-muted-foreground">{p.age} years{p.gender ? ` · ${p.gender}` : ""}</p>
            </div>
            <div className="rounded-2xl bg-navy px-8 py-4 text-center text-navy-foreground dark:ring-2 dark:ring-emergency/35">
              <Droplet className="mx-auto h-5 w-5 animate-heartbeat text-accent dark:text-emergency" />
              <p className="text-xs uppercase tracking-wider opacity-70">Blood group</p>
              <p className="font-display text-5xl font-bold">{p.bloodGroup}</p>
            </div>
          </div>

          <div className="border-t border-border p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Medical information</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div><h3 className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-5 w-5 text-emergency" /> Allergies</h3><List items={p.allergies} danger /></div>
              <div><h3 className="flex items-center gap-2 font-semibold"><Stethoscope className="h-5 w-5 text-primary" /> Conditions</h3><List items={p.conditions} /></div>
              <div><h3 className="flex items-center gap-2 font-semibold"><Pill className="h-5 w-5 text-primary" /> Medications</h3><List items={p.medications} /></div>
              <div><h3 className="flex items-center gap-2 font-semibold"><FileText className="h-5 w-5 text-primary" /> Notes</h3><p className="mt-2">{p.notes || "None"}</p></div>
            </div>
          </div>

          <div className="border-t border-border p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Emergency contacts</p>
            {p.contacts.length === 0 && <p className="mt-3 text-muted-foreground">No contacts saved.</p>}
            <ul className="mt-3 space-y-3">
              {p.contacts.map((c) => (
                <li key={c.name + c.phone} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
                  <div><p className="text-lg font-semibold">{c.name}</p><p className="text-muted-foreground">{c.relation || "Contact"} · {c.phone}</p></div>
                  <button onClick={() => call(c.name, c.phone)} className="flex items-center gap-2 rounded-full bg-emergency px-5 py-3 font-semibold text-emergency-foreground hover:opacity-90">
                    <Phone className="h-5 w-5" /> Call {c.name.split(" ")[0]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <HandoffSummary patient={p} />
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Educational prototype · demo records stored on this device only.</p>
      </div>
    </section>
  );
}
