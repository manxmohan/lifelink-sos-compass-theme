import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Droplet, HeartPulse, Pencil, Pill, Shield, Stethoscope, User } from "lucide-react";
import { useState } from "react";
import { DemoNotice, PageHeader } from "@/components/PageHeader";
import { useMedicalProfile, type MedicalProfile } from "@/lib/use-saved-data";

export const Route = createFileRoute("/medical")({
  head: () => ({
    meta: [
      { title: "Medical Profile — Life Link" },
      { name: "description", content: "Your Life Link medical profile with blood group, allergies and conditions." },
      { property: "og:title", content: "Medical Profile — Life Link" },
      { property: "og:description", content: "Your Life Link medical profile with blood group, allergies and conditions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MedicalPage,
});

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const inputClass = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function Tags({ items, tone }: { items: string[]; tone: "red" | "navy" }) {
  if (items.length === 0) return <p className="mt-3 text-sm text-muted-foreground">None</p>;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
        {items.map((i) => (
        <span key={i} className={`rounded-full px-3 py-1 text-sm transition-transform hover:scale-105 ${tone === "red" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>{i}</span>
      ))}
    </div>
  );
}

// Turns "a, b, c" into ["a", "b", "c"].
const toList = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);

function EditForm({ profile, onSave, onCancel }: { profile: MedicalProfile; onSave: (p: MedicalProfile) => void; onCancel: () => void }) {
  const [p, setP] = useState(profile);
  const [lists, setLists] = useState({
    allergies: profile.allergies.join(", "),
    conditions: profile.conditions.join(", "),
    medications: profile.medications.join(", "),
  });
  const field = (label: string, key: keyof MedicalProfile, type = "text") => (
    <label className="block text-sm font-medium">
      {label}
      <input type={type} className={inputClass} value={String(p[key])}
        onChange={(e) => setP({ ...p, [key]: type === "number" ? Number(e.target.value) : e.target.value })} />
    </label>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...p, allergies: toList(lists.allergies), conditions: toList(lists.conditions), medications: toList(lists.medications) });
      }}
      className="animate-fade-up rounded-3xl bg-card p-6 shadow-card md:p-8"
    >
      <h2 className="text-xl font-bold">Edit medical profile</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {field("Full name", "name")}
        {field("Age", "age", "number")}
        {field("Gender", "gender")}
        <label className="block text-sm font-medium">
          Blood group
          <select className={inputClass} value={p.bloodGroup} onChange={(e) => setP({ ...p, bloodGroup: e.target.value })}>
            {bloodGroups.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        {field("Height (cm)", "heightCm", "number")}
        {field("Weight (kg)", "weightKg", "number")}
        {(["allergies", "conditions", "medications"] as const).map((k) => (
          <label key={k} className="block text-sm font-medium capitalize sm:col-span-2">
            {k} <span className="font-normal text-muted-foreground">(separate with commas)</span>
            <input className={inputClass} value={lists[k]} onChange={(e) => setLists({ ...lists, [k]: e.target.value })} />
          </label>
        ))}
        {field("Insurance", "insurance")}
        <label className="block text-sm font-medium sm:col-span-2">
          Additional emergency information
          <textarea rows={3} className={inputClass} value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={p.organDonor} onChange={(e) => setP({ ...p, organDonor: e.target.checked })} /> Organ donor
        </label>
      </div>
      <div className="mt-6 flex gap-3">
        <button type="submit" className="rounded-full bg-emergency px-6 py-2.5 font-medium text-emergency-foreground hover:opacity-90">Save</button>
        <button type="button" onClick={onCancel} className="rounded-full border border-border px-6 py-2.5 font-medium hover:bg-muted">Cancel</button>
      </div>
    </form>
  );
}

function MedicalPage() {
  const [p, save, reset] = useMedicalProfile();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <>
      <PageHeader icon={<HeartPulse className="h-3.5 w-3.5" />} eyebrow="Medical Profile" title="Vital info, ready when it matters" text="Responders instantly see what they need to treat you safely. Your edits are saved on this device only." />
      <section className="mx-auto max-w-6xl px-4 pt-10">
        {!editing && (
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => { setEditing(true); setSaved(false); }} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:opacity-90">
              <Pencil className="h-4 w-4" /> Edit profile
            </button>
            <button onClick={() => { reset(); setSaved(false); }} className="rounded-full border border-input px-5 py-2.5 text-sm font-medium hover:bg-muted">Reset to sample</button>
            {saved && <span className="animate-pop-in text-sm font-medium text-success">Saved on this device ✓</span>}
          </div>
        )}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        {editing ? (
          <EditForm profile={p} onCancel={() => setEditing(false)} onSave={(next) => { save(next); setEditing(false); setSaved(true); }} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-navy p-8 text-navy-foreground shadow-card dark:bg-card dark:text-card-foreground dark:ring-1 dark:ring-emergency/35">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-navy-foreground/10 dark:bg-accent dark:text-accent-foreground"><User className="h-8 w-8" /></span>
              <h2 className="mt-5 text-2xl font-bold">{p.name}</h2>
              <p className="text-navy-foreground/70 dark:text-muted-foreground">{p.age} yrs · {p.gender}</p>
              <div className="mt-8 rounded-2xl bg-emergency p-6 text-center text-emergency-foreground dark:shadow-sm">
                <Droplet className="mx-auto h-6 w-6 animate-heartbeat" />
                <p className="mt-1 text-xs uppercase tracking-wider opacity-80">Blood group</p>
                <p className="font-display text-5xl font-bold">{p.bloodGroup}</p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 text-center text-sm">
                <div className="rounded-xl bg-navy-foreground/10 p-3 dark:bg-muted/60 dark:ring-1 dark:ring-border"><p className="font-semibold">{p.heightCm} cm</p><p className="text-navy-foreground/80 dark:text-muted-foreground">Height</p></div>
                <div className="rounded-xl bg-navy-foreground/10 p-3 dark:bg-muted/60 dark:ring-1 dark:ring-border"><p className="font-semibold">{p.weightKg} kg</p><p className="text-navy-foreground/80 dark:text-muted-foreground">Weight</p></div>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
              <div className="rounded-3xl bg-card p-6 shadow-card"><h3 className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-5 w-5 text-emergency" /> Allergies</h3><Tags items={p.allergies} tone="red" /></div>
              <div className="rounded-3xl bg-card p-6 shadow-card"><h3 className="flex items-center gap-2 font-semibold"><Stethoscope className="h-5 w-5 text-primary" /> Conditions</h3><Tags items={p.conditions} tone="navy" /></div>
              <div className="rounded-3xl bg-card p-6 shadow-card"><h3 className="flex items-center gap-2 font-semibold"><Pill className="h-5 w-5 text-primary" /> Medications</h3><Tags items={p.medications} tone="navy" /></div>
              <div className="rounded-3xl bg-card p-6 shadow-card">
                <h3 className="flex items-center gap-2 font-semibold"><Shield className="h-5 w-5 text-primary" /> Other</h3>
                <p className="mt-3 text-sm">Organ donor: <b>{p.organDonor ? "Yes" : "No"}</b></p>
                <p className="mt-1 text-sm text-muted-foreground">{p.insurance}</p>
                {p.notes && <p className="mt-3 text-sm">{p.notes}</p>}
              </div>
            </div>
          </div>
        )}
      </section>
      <DemoNotice />
    </>
  );
}
