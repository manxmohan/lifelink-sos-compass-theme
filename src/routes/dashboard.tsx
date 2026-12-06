import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Pencil, Printer, QrCode, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { MedicalQr, useQrImage } from "@/components/MedicalQr";
import { DemoNotice, PageHeader } from "@/components/PageHeader";
import { getActive, registerPatient, setActivePatient, usePatientStore } from "@/lib/patient-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Medical QR — Life Link" },
      { name: "description", content: "View, download and print your Life Link Medical QR code." },
      { property: "og:title", content: "My Medical QR — Life Link" },
      { property: "og:description", content: "View, download and print your Life Link Medical QR code." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const inputClass = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";
const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function RegisterForm({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ name: "", age: "", bloodGroup: "O+", contactName: "", contactRelation: "", contactPhone: "" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        registerPatient({ ...f, age: Number(f.age) || 0 });
        onDone();
      }}
      className="mt-4 grid animate-fade-up gap-3 sm:grid-cols-2"
    >
      <label className="text-sm font-medium">Full name<input required className={inputClass} value={f.name} onChange={set("name")} /></label>
      <label className="text-sm font-medium">Age<input required type="number" min={0} className={inputClass} value={f.age} onChange={set("age")} /></label>
      <label className="text-sm font-medium">Blood group
        <select className={inputClass} value={f.bloodGroup} onChange={set("bloodGroup")}>{bloodGroups.map((b) => <option key={b}>{b}</option>)}</select>
      </label>
      <label className="text-sm font-medium">Emergency contact name<input required className={inputClass} value={f.contactName} onChange={set("contactName")} /></label>
      <label className="text-sm font-medium">Relationship<input className={inputClass} value={f.contactRelation} onChange={set("contactRelation")} /></label>
      <label className="text-sm font-medium">Contact phone<input required type="tel" className={inputClass} value={f.contactPhone} onChange={set("contactPhone")} /></label>
      <button type="submit" className="rounded-full bg-emergency py-2.5 font-medium text-emergency-foreground hover:opacity-90 sm:col-span-2">Register & create QR</button>
    </form>
  );
}

function Dashboard() {
  const state = usePatientStore();
  const p = getActive(state);
  const qr = useQrImage(p.id);
  const [registering, setRegistering] = useState(false);

  const download = () => {
    const a = document.createElement("a");
    a.href = qr;
    a.download = `lifelink-medical-qr-${p.id}.png`;
    a.click();
  };
  const print = () => {
    const w = window.open("", "_blank", "width=480,height=640");
    if (!w) return;
    w.document.write(`<html><head><title>Life Link Medical QR</title></head><body style="font-family:sans-serif;text-align:center;padding:24px">
      <h2 style="margin:0">LIFE LINK · MEDICAL QR</h2><p>${p.name} · ID ${p.id}</p><img src="${qr}" style="width:320px"/>
      <p style="font-size:12px">Scan with Life Link in an emergency.</p></body></html>`);
    w.document.close();
    w.onload = () => w.print();
  };

  return (
    <>
      <PageHeader icon={<QrCode className="h-3.5 w-3.5" />} eyebrow="User Dashboard" title="My Medical QR" text="Rescuers scan this code to see your blood group, allergies and emergency contacts instantly." />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-5">
        <div className="flex flex-col items-center rounded-3xl bg-navy p-8 text-center text-navy-foreground shadow-card lg:col-span-2 dark:bg-card dark:text-card-foreground dark:ring-1 dark:ring-emergency/35">
          <p className="text-xs font-medium uppercase tracking-widest text-accent dark:text-emergency">Life Link · Medical QR</p>
          <h2 className="mt-2 text-2xl font-bold">{p.name}</h2>
          <p className="mb-6 text-sm text-navy-foreground/70 dark:text-muted-foreground">Patient ID {p.id} · Blood <span className="dark:text-emergency">{p.bloodGroup}</span></p>
          <MedicalQr id={p.id} name={p.name} />
          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <button onClick={download} disabled={!qr} className="flex items-center justify-center gap-2 rounded-full bg-emergency py-2.5 text-sm font-medium text-emergency-foreground hover:opacity-90">
              <Download className="h-4 w-4" /> Download
            </button>
            <button onClick={print} disabled={!qr} className="flex items-center justify-center gap-2 rounded-full border border-navy-foreground/25 py-2.5 text-sm font-medium hover:bg-navy-foreground/10 dark:border-border dark:bg-secondary dark:text-secondary-foreground dark:hover:bg-muted">
              <Printer className="h-4 w-4" /> Print
            </button>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-3">
          <div className="rounded-3xl bg-card p-6 shadow-card">
            <h3 className="text-lg font-semibold">What's on your record</h3>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Age</dt><dd className="font-medium">{p.age}</dd></div>
              <div><dt className="text-muted-foreground">Blood group</dt><dd className="font-medium">{p.bloodGroup}</dd></div>
              <div><dt className="text-muted-foreground">Allergies</dt><dd className="font-medium">{p.allergies.join(", ") || "None"}</dd></div>
              <div><dt className="text-muted-foreground">Conditions</dt><dd className="font-medium">{p.conditions.join(", ") || "None"}</dd></div>
              <div><dt className="text-muted-foreground">Medications</dt><dd className="font-medium">{p.medications.join(", ") || "None"}</dd></div>
              <div><dt className="text-muted-foreground">Emergency contact</dt><dd className="font-medium">{p.contacts[0] ? `${p.contacts[0].name} · ${p.contacts[0].phone}` : "None"}</dd></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/medical" className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"><Pencil className="h-4 w-4" /> Update medical info</Link>
              <Link to="/contacts" className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted"><Users className="h-4 w-4" /> Edit contacts</Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Your QR code never changes when you update your info — scanners always see the latest details.</p>
          </div>

          <div className="rounded-3xl bg-card p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">Demo users</h3>
              <button onClick={() => setRegistering(!registering)} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-muted">
                <UserPlus className="h-4 w-4" /> Register new user
              </button>
            </div>
            {registering && <RegisterForm onDone={() => setRegistering(false)} />}
            <div className="mt-4 flex flex-wrap gap-2">
              {state.patients.map((u) => (
                <button key={u.id} onClick={() => setActivePatient(u.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${u.id === p.id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}>
                  {u.name} · {u.id}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Switch user to see and edit their own QR code and profile.</p>
          </div>
        </div>
      </section>
      <DemoNotice />
    </>
  );
}
