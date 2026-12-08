import { Link } from "@tanstack/react-router";
import { Ambulance, Check, CheckCircle2, HeartHandshake, HeartPulse, Loader2, MapPin, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { sampleLocation } from "@/lib/sample-data";
import { useContacts } from "@/lib/use-saved-data";

// Demo SOS button. Flow: idle -> countdown (3s, can cancel) -> sending -> sent.
// Nothing real is sent — it only shows a confirmation on screen.
type Stage = "idle" | "countdown" | "sending" | "sent";

const dispatchSteps = [
  { label: "Locking GPS coordinates", icon: MapPin },
  { label: "Attaching medical profile", icon: HeartPulse },
  { label: "Notifying emergency contacts", icon: Users },
] as const;

export function SosButton({ size = "lg" }: { size?: "md" | "lg" }) {
  const [stage, setStage] = useState<Stage>("idle");
  const [count, setCount] = useState(3);
  const [dispatchStep, setDispatchStep] = useState(0);
  const [emergencyContacts] = useContacts();

  useEffect(() => {
    if (stage === "countdown") {
      if (count === 0) {
        setDispatchStep(0);
        setStage("sending");
        return;
      }
      const t = setTimeout(() => setCount((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }
    if (stage === "sending") {
      if (dispatchStep < dispatchSteps.length) {
        const t = setTimeout(() => setDispatchStep((s) => s + 1), 600);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setStage("sent"), 450);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [stage, count, dispatchStep]);

  const start = () => { setCount(3); setDispatchStep(0); setStage("countdown"); };
  const reset = () => setStage("idle");
  const dim = size === "lg" ? "h-48 w-48 text-4xl" : "h-36 w-36 text-3xl";
  const ringCircumference = 2 * Math.PI * 52;
  const ringProgress = ((3 - count) / 3) * ringCircumference;

  const modal = stage !== "idle" ? (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-pop-in rounded-3xl bg-card p-8 text-center text-card-foreground shadow-card">
        {stage === "countdown" && (
          <>
            <p className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-emergency">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emergency animate-gps-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emergency" />
              </span>
              Sending alert in
            </p>
            <div className="relative mx-auto my-5 grid h-32 w-32 place-items-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="6" className="text-emergency/15" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringProgress}
                  className="text-emergency transition-[stroke-dashoffset] duration-700 ease-out"
                />
              </svg>
              <p key={count} className="animate-count-tick font-display text-6xl font-bold text-foreground">{count}</p>
            </div>
            <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2 font-medium hover:bg-muted active:scale-95">
              <X className="h-4 w-4" /> Cancel
            </button>
          </>
        )}
        {stage === "sending" && (
          <>
            <div className="relative mx-auto grid h-16 w-16 place-items-center">
              <span aria-hidden="true" className="absolute inset-0 rounded-full bg-emergency/20 animate-gps-ping" />
              <Loader2 className="relative h-12 w-12 animate-spin text-emergency" />
            </div>
            <p className="mt-4 font-display text-xl font-semibold">Sharing location & medical profile…</p>
            <p className="mt-1 text-sm text-muted-foreground">Dispatching emergency handoff packet</p>
            <ul className="mt-5 space-y-2.5 text-left text-sm">
              {dispatchSteps.map((step, index) => {
                const done = index < dispatchStep;
                const active = index === dispatchStep;
                const StepIcon = step.icon;
                return (
                  <li
                    key={step.label}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-all duration-300 ${
                      done
                        ? "border-success/35 bg-success/10 text-foreground"
                        : active
                          ? "border-emergency/40 bg-emergency/5 text-foreground"
                          : "border-border/60 bg-muted/50 text-muted-foreground opacity-65"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <StepIcon className={`h-4 w-4 ${done ? "text-success" : active ? "text-emergency" : "text-muted-foreground"}`} />
                      {step.label}
                    </span>
                    {done ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-success text-primary-foreground animate-pop-in">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : active ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emergency" />
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden="true" />
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {stage === "sent" && (
          <>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15 animate-pop-in">
              <CheckCircle2 className="h-11 w-11 text-success" />
            </div>
            <h3 className="mt-3 text-2xl font-bold">Emergency alert sent (demo)</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              In a real system, your location and medical details would now reach responders and your contacts.
            </p>
            <div className="mt-5 space-y-2 rounded-2xl bg-muted p-4 text-left text-sm">
              <p className="flex items-center gap-2 animate-fade-up"><MapPin className="h-4 w-4 text-emergency" /> {sampleLocation.label}</p>
              <p className="animate-fade-up" style={{ animationDelay: "90ms" }}>Notified: {emergencyContacts.slice(0, 2).map((c) => c.name).join(", ")}</p>
              <div className="animate-fade-up pt-1" style={{ animationDelay: "180ms" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">Nearest ambulance ETA: ~4 min</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-success animate-gps-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                    </span>
                    En route
                  </span>
                </div>
                <div className="relative mt-3 h-2.5 w-full rounded-full bg-background/80">
                  <div className="animate-eta-progress h-full rounded-full bg-gradient-to-r from-primary to-emergency" />
                  <span className="animate-eta-drive absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full border border-border bg-card text-emergency shadow-sm">
                    <Ambulance className="h-3.5 w-3.5" />
                  </span>
                  <span aria-hidden="true" className="absolute right-0 top-1/2 -translate-y-1/2 flex h-3 w-3 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emergency/60 animate-gps-ping" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emergency" />
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">No real alert was sent. This is an educational prototype.</p>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <Link
                to="/aid"
                onClick={reset}
                className="flex items-center justify-center gap-2 rounded-full border border-border bg-secondary py-3 text-sm font-medium text-secondary-foreground hover:bg-muted active:scale-[0.98]"
              >
                <HeartHandshake className="h-4 w-4 text-emergency" /> First-Aid Pacer
              </Link>
              <button onClick={reset} className="w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground hover:opacity-90 active:scale-[0.98]">
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="relative inline-flex items-center justify-center">
        {stage === "idle" && (
          <div aria-hidden="true" className="sos-ripple-stage pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="sos-ambient-pool" />
            <span className="sos-wave sos-wave-1" />
            <span className="sos-wave sos-wave-2" />
            <span className="sos-wave sos-wave-3" />
            <span className="sos-wave sos-wave-4" />
            <span className="sos-wave sos-wave-5" />
            <span className="sos-wave sos-wave-6" />
          </div>
        )}
        <div className={`relative z-10 ${stage === "idle" ? "animate-sos-float" : ""}`}>
          <button
            onClick={start}
            className={`sos-button-3d relative overflow-hidden ${dim} rounded-full font-display font-bold text-emergency-foreground transition duration-200 hover:-translate-y-0.5 hover:scale-[1.04] active:translate-y-1 active:scale-[0.96]`}
          >
            <span className="relative z-10 block drop-shadow-[0_2px_3px_oklch(0.20_0.08_14/0.45)]">
              SOS
              <span className="mt-0.5 block text-xs font-medium tracking-wide opacity-95">Tap for demo</span>
            </span>
          </button>
        </div>
      </div>

      {modal && (typeof document !== "undefined" ? createPortal(modal, document.body) : modal)}
    </>
  );
}
