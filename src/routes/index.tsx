import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake, HeartPulse, Hospital, MapPin, ShieldAlert, Users, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SosButton } from "@/components/SosButton";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Emergency Response Assistance — Life Link" },
      { name: "description", content: "Life Link reduces emergency response delays by sharing your location and medical info instantly." },
      { property: "og:title", content: "Emergency Response Assistance — Life Link" },
      { property: "og:description", content: "Life Link reduces emergency response delays by sharing your location and medical info instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

// Feature cards shown on the home page — each links to its own page.
const features = [
  { to: "/sos", icon: ShieldAlert, title: "Emergency SOS", text: "One tap to alert responders and loved ones." },
  { to: "/location", icon: MapPin, title: "Live Location", text: "Share exactly where you are, instantly." },
  { to: "/nearby", icon: Hospital, title: "Nearby Help", text: "Find hospitals, ambulances and police nearby." },
  { to: "/aid", icon: HeartHandshake, title: "First-Aid Guide", text: "CPR & breathing pacer plus emergency steps." },
  { to: "/medical", icon: HeartPulse, title: "Medical Profile", text: "Blood group, allergies and conditions ready." },
  { to: "/contacts", icon: Users, title: "Emergency Contacts", text: "Your trusted people, notified automatically." },
] as const;

function MetricValue({ target, suffix, prefix = "" }: { target: number; suffix: string; prefix?: string }) {
  const [value, setValue] = useState(target);
  const ref = useRef<HTMLParagraphElement | null>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting || hasAnimated.current) return;
      hasAnimated.current = true;
      observer.disconnect();
      const duration = 700;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.max(1, Math.round(target * eased)));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.3 });

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <p ref={ref} className="font-display text-4xl font-bold text-accent dark:text-emergency">
      {prefix}{value}{suffix}
    </p>
  );
}

function Home() {
  return (
    <>
      <section className="bg-hero text-foreground dark:bg-emergency-grid dark:shadow-[inset_0_-1px_0_var(--border)]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-2 md:py-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm font-semibold text-foreground shadow-card dark:border-emergency/35 dark:bg-accent dark:text-accent-foreground dark:shadow-none">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emergency animate-gps-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emergency" />
              </span>
              <Zap className="h-3.5 w-3.5 text-emergency" /> Every second counts
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
              Help that reaches you <span className="text-emergency">faster.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Life Link connects you to emergency assistance in one tap — sharing your location and vital
              medical information so responders can act without delay.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/sos" className="rounded-full bg-emergency px-6 py-3 font-medium text-emergency-foreground transition hover:scale-[1.03] hover:opacity-95 active:scale-95">Try SOS demo</Link>
              <Link to="/nearby" className="rounded-full border-2 border-foreground/70 px-6 py-3 font-medium text-foreground transition hover:bg-foreground/10 active:scale-95 dark:border-border dark:bg-card/85 dark:hover:border-emergency/50 dark:hover:bg-accent">Find nearby help</Link>
            </div>
          </div>
          <div
            className="flex flex-col items-center gap-4 animate-fade-up"
            style={{ animationDelay: "200ms" }}
          >
            <div className="animate-float-slow">
              <SosButton />
            </div>
            <p className="text-sm text-muted-foreground">
              Demo only · no real alert is sent
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold">Everything you need in an emergency</h2>
        <p className="mt-2 text-muted-foreground">Designed to remove the delays that cost lives.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Link key={f.to} to={f.to} style={{ animationDelay: `${i * 80}ms` }}
              className="group animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:border-emergency/40 active:scale-[0.99] dark:hover:border-emergency/50">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-foreground transition duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-emergency group-hover:text-emergency-foreground">
                  <f.icon className="h-6 w-6" />
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 transition duration-200 group-hover:translate-x-0 group-hover:text-emergency group-hover:opacity-100" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="animate-fade-up grid gap-6 rounded-3xl bg-navy p-8 text-navy-foreground md:grid-cols-3 md:p-12 dark:bg-card dark:text-foreground dark:ring-1 dark:ring-emergency/35 dark:shadow-card">
          <div><MetricValue target={8} suffix=" min" /><p className="mt-1 text-navy-foreground/70 dark:text-muted-foreground">average delay we aim to cut</p></div>
          <div><MetricValue target={1} suffix=" tap" /><p className="mt-1 text-navy-foreground/70 dark:text-muted-foreground">to share location & medical info</p></div>
          <div><MetricValue target={24} suffix="/7" /><p className="mt-1 text-navy-foreground/70 dark:text-muted-foreground">access to nearby facilities</p></div>
        </div>
      </section>
    </>
  );
}
