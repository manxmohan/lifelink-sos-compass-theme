import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Flame,
  HeartHandshake,
  HeartPulse,
  Hospital,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DemoNotice, PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/aid")({
  head: () => ({
    meta: [
      { title: "First-Aid Guide — Life Link" },
      { name: "description", content: "Interactive CPR and breathing pacer ring with step-by-step emergency first-aid instructions." },
      { property: "og:title", content: "First-Aid Guide — Life Link" },
      { property: "og:description", content: "Interactive CPR and breathing pacer ring with step-by-step emergency first-aid instructions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FirstAidPage,
});

type PacerMode = "cpr" | "breath";
type BreathPhase = "inhale" | "hold" | "exhale";

const CPR_BPM = 110;
const CPR_INTERVAL_MS = Math.round(60_000 / CPR_BPM);

const breathSequence: { phase: BreathPhase; label: string; seconds: number; scale: number }[] = [
  { phase: "inhale", label: "Breathe in", seconds: 4, scale: 1.18 },
  { phase: "hold", label: "Hold gently", seconds: 2, scale: 1.18 },
  { phase: "exhale", label: "Breathe out", seconds: 4, scale: 0.78 },
];

type GuideTopic = {
  id: string;
  title: string;
  icon: typeof HeartPulse;
  urgent: string;
  steps: string[];
  avoid: string;
};

const guideTopics: GuideTopic[] = [
  {
    id: "cpr",
    title: "Cardiac Arrest (CPR)",
    icon: HeartPulse,
    urgent: "Call 112 immediately & switch to Hands-Only CPR if unresponsive and not breathing normally.",
    steps: [
      "Tap shoulders firmly and shout to check responsiveness; check chest rise for up to 10 seconds.",
      "Place the heel of one hand on the center of the chest (lower half of breastbone) and interlock your other hand on top.",
      "Push hard and fast 5–6 cm deep following the 110 BPM pacer ring; let the chest recoil fully between compressions.",
      "Continue without interruption until an AED arrives, emergency responders take over, or the person starts breathing.",
    ],
    avoid: "Do not stop compressions to check for a pulse repeatedly or lean your weight on the chest between pushes.",
  },
  {
    id: "bleeding",
    title: "Severe Bleeding",
    icon: Activity,
    urgent: "Apply firm, direct pressure right away—every second of pressure preserves blood volume.",
    steps: [
      "Put on gloves if available or use clean cloth/gauze, then press firmly and steadily directly over the wound.",
      "If blood soaks through, place another clean pad on top without lifting the first layer.",
      "Keep the injured person lying flat and warm while maintaining continuous pressure.",
      "If severe limb bleeding won't stop with direct pressure, apply a tourniquet 5–7 cm above the wound (not over a joint) if trained.",
    ],
    avoid: "Do not remove soaked dressings or embedded objects—stabilize around any impaled object instead.",
  },
  {
    id: "choking",
    title: "Choking (Adult)",
    icon: Wind,
    urgent: "If the person cannot cough, speak, or breathe, act immediately.",
    steps: [
      "Ask \"Are you choking?\"—if they can cough forcefully, encourage them to keep coughing.",
      "If silent or unable to breathe, lean them forward and deliver up to 5 firm back blows between the shoulder blades.",
      "If still blocked, stand behind them and give up to 5 inward-and-upward abdominal thrusts just above the navel.",
      "Alternate 5 back blows and 5 abdominal thrusts until the airway clears or they become unresponsive (begin CPR).",
    ],
    avoid: "Do not perform blind finger sweeps in the mouth or give water while the airway is obstructed.",
  },
  {
    id: "allergy",
    title: "Severe Allergy",
    icon: AlertTriangle,
    urgent: "Look for swelling of lips/tongue, wheezing, dizziness, or widespread hives.",
    steps: [
      "Call emergency services (112) immediately and check their Medical QR / allergies card.",
      "If they carry an epinephrine auto-injector (EpiPen), inject into the outer mid-thigh and hold for 3–10 seconds per label.",
      "Help them lie flat with legs slightly raised (or sit upright if breathing is difficult).",
      "Be ready to give a second dose after 5–15 minutes if symptoms do not improve before paramedics arrive.",
    ],
    avoid: "Do not make them stand up or walk suddenly—rapid posture changes can drop blood pressure dangerously.",
  },
  {
    id: "burns",
    title: "Burns",
    icon: Flame,
    urgent: "Cool the burn promptly with clean running water to stop deeper tissue damage.",
    steps: [
      "Move the person away from the heat source safely (for electrical burns, switch off power first).",
      "Hold the burned area under cool (not ice-cold) running tap water for at least 20 minutes.",
      "Gently remove rings, watches, or loose clothing near the burn before swelling starts.",
      "Cover loosely with cling film or a clean, non-fluffy sterile dressing and seek medical care.",
    ],
    avoid: "Never apply ice, butter, toothpaste, oil, or pop blisters—these worsen tissue damage and infection risk.",
  },
];

// Plays a short soft tone via Web Audio API without external audio files.
function playPulseTone(ctx: AudioContext, freq: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.09);
}

function PacerRingCard() {
  const [mode, setMode] = useState<PacerMode>("cpr");
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  // CPR state
  const [beats, setBeats] = useState(0);
  const [pulseActive, setPulseActive] = useState(false);

  // Breathing state
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(breathSequence[0]!.seconds);
  const [cycles, setCycles] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const ensureAudio = () => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioCtor = window.AudioContext;
      if (AudioCtor) audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current?.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  useEffect(() => {
    if (!running || mode !== "cpr") return undefined;
    const tick = () => {
      setBeats((b) => {
        const next = b + 1;
        if (soundOn && audioCtxRef.current) {
          playPulseTone(audioCtxRef.current, next % 30 === 0 ? 880 : 520);
        }
        return next;
      });
      setPulseActive(true);
      setTimeout(() => setPulseActive(false), 180);
    };
    const id = setInterval(tick, CPR_INTERVAL_MS);
    return () => clearInterval(id);
  }, [running, mode, soundOn]);

  useEffect(() => {
    if (!running || mode !== "breath") return undefined;
    const id = setInterval(() => {
      setSecLeft((s) => {
        if (s > 1) return s - 1;
        const nextIdx = (phaseIdx + 1) % breathSequence.length;
        setPhaseIdx(nextIdx);
        if (nextIdx === 0) setCycles((c) => c + 1);
        if (soundOn && audioCtxRef.current) {
          playPulseTone(audioCtxRef.current, nextIdx === 0 ? 440 : nextIdx === 1 ? 520 : 350);
        }
        return breathSequence[nextIdx]!.seconds;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, phaseIdx, soundOn]);

  const switchMode = (next: PacerMode) => {
    setRunning(false);
    setMode(next);
    setPulseActive(false);
    setPhaseIdx(0);
    setSecLeft(breathSequence[0]!.seconds);
  };

  const reset = () => {
    setRunning(false);
    setBeats(0);
    setPulseActive(false);
    setPhaseIdx(0);
    setSecLeft(breathSequence[0]!.seconds);
    setCycles(0);
  };

  const toggleRun = () => {
    if (!running && soundOn) ensureAudio();
    setRunning((r) => !r);
  };

  const toggleSound = () => {
    const next = !soundOn;
    if (next) ensureAudio();
    setSoundOn(next);
  };

  const currentBreath = breathSequence[phaseIdx]!;
  const cprCycleCount = beats % 30 === 0 && beats > 0 ? 30 : beats % 30;
  const ringCircumference = 2 * Math.PI * 86;
  const cprDashOffset = ringCircumference * (1 - cprCycleCount / 30);
  const breathProgress = 1 - secLeft / currentBreath.seconds;
  const breathDashOffset = ringCircumference * (1 - breathProgress);

  return (
    <div className="rounded-3xl bg-navy p-7 text-navy-foreground shadow-card md:p-9 dark:ring-1 dark:ring-border">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-navy-foreground/10 p-1">
          <button
            type="button"
            onClick={() => switchMode("cpr")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition active:scale-95 ${
              mode === "cpr" ? "bg-emergency text-emergency-foreground shadow-sm" : "text-navy-foreground/80 hover:text-navy-foreground"
            }`}
          >
            CPR · {CPR_BPM} BPM
          </button>
          <button
            type="button"
            onClick={() => switchMode("breath")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition active:scale-95 ${
              mode === "breath" ? "bg-primary text-primary-foreground shadow-sm" : "text-navy-foreground/80 hover:text-navy-foreground"
            }`}
          >
            Calm Breathing
          </button>
        </div>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/20 px-3 py-1.5 text-xs font-medium text-navy-foreground/85 hover:bg-navy-foreground/10 active:scale-95"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-accent" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundOn ? "Beat sound on" : "Sound off"}
        </button>
      </div>

      <div className="mt-8 flex flex-col items-center text-center">
        <div className="relative grid h-56 w-56 place-items-center">
          {running && mode === "cpr" && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-3 rounded-full border-2 border-emergency/50 transition-transform duration-150 ${
                pulseActive ? "scale-110 opacity-100" : "scale-95 opacity-35"
              }`}
            />
          )}
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeWidth="8" className="text-navy-foreground/15" />
            <circle
              cx="100"
              cy="100"
              r="86"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={mode === "cpr" ? cprDashOffset : breathDashOffset}
              className={`${mode === "cpr" ? "text-emergency" : "text-accent"} transition-[stroke-dashoffset] duration-300 ease-out`}
            />
          </svg>

          {mode === "cpr" ? (
            <div
              className={`grid h-40 w-40 place-items-center rounded-full bg-emergency text-emergency-foreground shadow-lg transition-transform duration-150 ${
                running && pulseActive ? "scale-105" : "scale-100"
              }`}
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest opacity-85">
                  {running ? "Push hard & fast" : "Ready · 110 BPM"}
                </p>
                <p key={beats} className="mt-1 font-display text-5xl font-bold leading-none animate-count-tick">
                  {beats}
                </p>
                <p className="mt-1.5 text-xs opacity-85">
                  Cycle {cprCycleCount}/30
                </p>
              </div>
            </div>
          ) : (
            <div
              className="grid h-36 w-36 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform duration-1000 ease-in-out"
              style={{ transform: `scale(${running ? currentBreath.scale : 1})` }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">{running ? currentBreath.label : "Calm Pacer"}</p>
                <p key={`${phaseIdx}-${secLeft}`} className="mt-1 font-display text-5xl font-bold leading-none animate-count-tick">
                  {running ? secLeft : "4-2-4"}
                </p>
                <p className="mt-1 text-[11px] opacity-80">{cycles} {cycles === 1 ? "cycle" : "cycles"}</p>
              </div>
            </div>
          )}
        </div>

        <p className="mt-5 max-w-sm text-sm text-navy-foreground/80">
          {mode === "cpr"
            ? "Center of the chest · 5–6 cm deep · Allow full chest recoil between compressions."
            : "Steady breathing helps reduce panic for an injured person or bystander while waiting for help."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={toggleRun}
            className="inline-flex items-center gap-2 rounded-full bg-emergency px-6 py-3 font-medium text-emergency-foreground transition hover:opacity-95 active:scale-95"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause pacer" : mode === "cpr" ? "Start CPR pacer" : "Start breathing guide"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/25 px-5 py-3 text-sm font-medium hover:bg-navy-foreground/10 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function FirstAidPage() {
  const [selectedId, setSelectedId] = useState(guideTopics[0]!.id);
  const topic = guideTopics.find((t) => t.id === selectedId) ?? guideTopics[0]!;
  const TopicIcon = topic.icon;

  return (
    <>
      <PageHeader
        icon={<HeartHandshake className="h-3.5 w-3.5" />}
        eyebrow="First-Aid Guide"
        title="Stay steady while help arrives"
        text="Follow the live CPR or calm-breathing pacer ring, and check quick steps for common emergencies."
      />

      <section className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <PacerRingCard />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            {guideTopics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
                  selectedId === t.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div key={topic.id} className="animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-card md:p-8">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <TopicIcon className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-2xl font-bold">{topic.title}</h2>
                <p className="mt-1 text-sm font-medium text-emergency">{topic.urgent}</p>
              </div>
            </div>

            <ol className="mt-6 space-y-3">
              {topic.steps.map((step, index) => (
                <li
                  key={step}
                  style={{ animationDelay: `${index * 65}ms` }}
                  className="animate-fade-up flex gap-3 rounded-2xl bg-muted/70 p-4 text-sm"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <p className="leading-relaxed text-card-foreground">{step}</p>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-2xl border border-emergency/25 bg-accent/60 p-4 text-sm text-accent-foreground">
              <p className="font-semibold">What to avoid</p>
              <p className="mt-1">{topic.avoid}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/sos"
                className="inline-flex items-center gap-2 rounded-full bg-emergency px-5 py-2.5 text-sm font-medium text-emergency-foreground transition hover:opacity-90 active:scale-95"
              >
                <ShieldAlert className="h-4 w-4" /> Open SOS Demo
              </Link>
              <Link
                to="/nearby"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted active:scale-95"
              >
                <Hospital className="h-4 w-4" /> Nearby Hospitals
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DemoNotice />
    </>
  );
}
