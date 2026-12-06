import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { DemoNotice, PageHeader } from "@/components/PageHeader";
import { SosButton } from "@/components/SosButton";

export const Route = createFileRoute("/sos")({
  head: () => ({
    meta: [
      { title: "Emergency SOS — Life Link" },
      { name: "description", content: "Try the Life Link SOS demo: one tap shares your location and medical profile." },
      { property: "og:title", content: "Emergency SOS — Life Link" },
      { property: "og:description", content: "Try the Life Link SOS demo: one tap shares your location and medical profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SosPage,
});

const steps = [
  ["Tap SOS", "A 3-second countdown lets you cancel accidental taps."],
  ["Location shared", "Your GPS position is attached to the alert."],
  ["Profile sent", "Blood group and allergies go to responders."],
  ["Contacts notified", "Your trusted contacts get an instant message."],
];

function SosPage() {
  return (
    <>
      <PageHeader icon={<ShieldAlert className="h-3.5 w-3.5" />} eyebrow="Emergency SOS" title="One tap. Help on the way." text="Press the button below to see how an emergency alert would work. This is a safe demo." />
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2">
        <div className="flex justify-center rounded-3xl bg-card py-16 shadow-card dark:ring-1 dark:ring-emergency/35">
          <SosButton />
        </div>
        <ol className="space-y-4">
          {steps.map(([t, d], i) => (
            <li key={t} style={{ animationDelay: `${i * 90}ms` }} className="animate-fade-up flex gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emergency font-bold text-emergency-foreground">{i + 1}</span>
              <div><p className="font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <DemoNotice />
    </>
  );
}
