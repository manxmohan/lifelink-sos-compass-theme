import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CameraOff, ImageUp, Loader2, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { findPatient, parseQrText, rememberScan } from "@/lib/patient-store";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Scan Medical QR — Life Link" },
      { name: "description", content: "Scan a Life Link Medical QR code with your camera or an image." },
      { property: "og:title", content: "Scan Medical QR — Life Link" },
      { property: "og:description", content: "Scan a Life Link Medical QR code with your camera or an image." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScanPage,
});

type Stage = "starting" | "scanning" | "no-camera" | "loading" | "error";
type Scanner = { stop: () => Promise<void>; isScanning: boolean };

function ScanPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>("starting");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const scannerRef = useRef<Scanner | null>(null);
  const handled = useRef(false);

  const stopCamera = async () => {
    const s = scannerRef.current;
    scannerRef.current = null;
    if (s?.isScanning) await s.stop().catch(() => {});
  };

  // Called with the text of any QR code we read.
  const handleText = useCallback(async (text: string) => {
    if (handled.current) return;
    handled.current = true;
    await stopCamera();
    const id = parseQrText(text);
    if (!id) { setError("This is not a Life Link Medical QR code."); setStage("error"); return; }
    if (!findPatient(id)) { setError(`No patient record found for ${id} on this device.`); setStage("error"); return; }
    setStage("loading");
    rememberScan(id);
    setTimeout(() => navigate({ to: "/patient" }), 1200);
  }, [navigate]);

  // Start the camera (the browser asks for permission).
  useEffect(() => {
    handled.current = false;
    let cancelled = false;
    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (cancelled) return;
      const scanner = new Html5Qrcode("ll-camera", { verbose: false });
      try {
        await scanner.start({ facingMode: "environment" }, { fps: 10 }, (t) => void handleText(t), () => {});
        if (cancelled) { await scanner.stop(); return; }
        scannerRef.current = scanner;
        setStage("scanning");
      } catch {
        if (!cancelled) setStage("no-camera");
      }
    })();
    return () => { cancelled = true; void stopCamera(); };
  }, [attempt, handleText]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    await stopCamera();
    handled.current = false;
    const { Html5Qrcode } = await import("html5-qrcode");
    try {
      const text = await new Html5Qrcode("ll-file", { verbose: false }).scanFile(file, false);
      await handleText(text);
    } catch {
      setError("No QR code was found in that image. Try a clearer photo.");
      setStage("error");
    }
  };

  const rescan = () => { setError(""); setStage("starting"); setAttempt((a) => a + 1); };

  return (
    <section className="min-h-screen bg-hero px-4 py-8 text-foreground dark:bg-emergency-grid">
      <div className="mx-auto max-w-lg">
        <Link to="/rescuer" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Rescuer dashboard</Link>
        <h1 className="mt-4 text-center text-3xl font-bold">Scan Medical QR</h1>
        <p className="mt-2 text-center text-muted-foreground">Position the Medical QR Code inside the frame.</p>

        <div className="relative mx-auto mt-6 aspect-square w-full overflow-hidden rounded-3xl bg-navy dark:shadow-card dark:ring-2 dark:ring-emergency/40">
          <div id="ll-camera" className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />
          {/* Light pink scanning frame in light mode, red scanning frame in dark mode */}
          <div className="pointer-events-none absolute inset-[12%] rounded-3xl border-4 border-accent/40 dark:border-emergency/90">
            <span className="absolute -left-1 -top-1 h-7 w-7 rounded-tl-2xl border-l-4 border-t-4 border-accent animate-pulse dark:border-emergency" />
            <span className="absolute -right-1 -top-1 h-7 w-7 rounded-tr-2xl border-r-4 border-t-4 border-accent animate-pulse dark:border-emergency" />
            <span className="absolute -bottom-1 -left-1 h-7 w-7 rounded-bl-2xl border-b-4 border-l-4 border-accent animate-pulse dark:border-emergency" />
            <span className="absolute -bottom-1 -right-1 h-7 w-7 rounded-br-2xl border-b-4 border-r-4 border-accent animate-pulse dark:border-emergency" />
            <div className="absolute inset-x-3 h-0.5 animate-scan-line rounded-full bg-accent shadow-[0_0_12px_var(--accent)] dark:bg-emergency dark:shadow-[0_0_12px_var(--emergency)]" />
          </div>
          {stage !== "scanning" && (
            <div className="absolute inset-0 grid place-items-center bg-navy/85 p-6 text-center text-navy-foreground">
              {stage === "starting" && <p className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Starting camera…</p>}
              {stage === "no-camera" && <div><CameraOff className="mx-auto h-10 w-10 text-accent dark:text-emergency" /><p className="mt-3 font-medium">Camera unavailable</p><p className="mt-1 text-sm text-navy-foreground/70">Allow camera access, or upload a photo of the QR code below.</p></div>}
              {stage === "loading" && <div><Loader2 className="mx-auto h-12 w-12 animate-spin text-accent dark:text-emergency" /><p className="mt-3 font-medium">Retrieving patient information…</p></div>}
              {stage === "error" && <div><XCircle className="mx-auto h-12 w-12 text-accent dark:text-emergency" /><p className="mt-3 font-medium">{error}</p></div>}
            </div>
          )}
        </div>
        <div id="ll-file" className="hidden" />

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-foreground/70 py-3 font-medium text-foreground transition hover:bg-foreground/10 dark:border-border dark:bg-card dark:hover:border-emergency/50 dark:hover:bg-muted">
            <ImageUp className="h-4 w-4" /> Upload QR image
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          <button onClick={rescan} className="flex items-center justify-center gap-2 rounded-full bg-emergency py-3 font-medium text-emergency-foreground transition hover:opacity-90">
            <RotateCcw className="h-4 w-4" /> Rescan
          </button>
        </div>
      </div>
    </section>
  );
}
