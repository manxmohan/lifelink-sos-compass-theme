import { Link } from "@tanstack/react-router";
import { HeartPulse, Menu, ScanLine, X } from "lucide-react";
import { useState } from "react";
import { AccountControl } from "./AccountControl";
import { ThemeToggle } from "./ThemeProvider";
import { Button } from "./ui/button";

// The list of pages shown in the navigation bar.
const navLinks = [
  { to: "/", label: "Home" },
  { to: "/sos", label: "SOS" },
  { to: "/location", label: "Location" },
  { to: "/nearby", label: "Nearby" },
  { to: "/aid", label: "First Aid" },
  { to: "/medical", label: "Medical" },
  { to: "/contacts", label: "Contacts" },
  { to: "/dashboard", label: "My QR" },
  { to: "/rescuer", label: "Rescuer" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-navy-foreground/10 bg-navy/95 text-navy-foreground backdrop-blur dark:border-border dark:bg-card/95 dark:text-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link to="/" className="group flex shrink-0 items-center gap-2 font-display text-lg font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emergency text-emergency-foreground transition-transform group-hover:scale-105 dark:shadow-[0_0_16px_oklch(0.6_0.24_25_/_0.4)]">
            <HeartPulse className="h-5 w-5 animate-heartbeat" />
          </span>
          <span className="whitespace-nowrap tracking-wide">
            LIFE <span className="text-accent dark:text-emergency">LINK</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 lg:gap-1">
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: true }}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm text-navy-foreground/75 transition hover:bg-navy-foreground/10 hover:text-navy-foreground active:scale-95 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                activeProps={{ className: "bg-navy-foreground/15 !text-navy-foreground shadow-sm dark:bg-emergency/15 dark:!text-emergency" }}
              >
                {l.label}
              </Link>
            ))}
            <AccountControl />
          </nav>

          <ThemeToggle />

          <Link
            to="/scan"
            className="group hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emergency px-4 py-2 text-sm font-semibold text-emergency-foreground transition hover:scale-[1.03] hover:opacity-95 active:scale-95 lg:ml-1 lg:flex"
          >
            <ScanLine className="h-4 w-4 transition-transform group-hover:scale-110" /> Scan Medical QR
          </Link>

          <Link
            to="/scan"
            aria-label="Scan Medical QR"
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emergency px-3 py-1.5 text-xs font-semibold text-emergency-foreground lg:hidden"
          >
            <ScanLine className="h-4 w-4" /> Scan QR
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      <nav
        aria-hidden={!open}
        className="mobile-nav flex flex-col gap-1 border-t border-navy-foreground/10 px-4 py-3 lg:hidden dark:border-border dark:bg-card"
        data-open={open}
        inert={!open}
      >
        {navLinks.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-navy-foreground/80 hover:bg-navy-foreground/10 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
            activeProps={{ className: "bg-navy-foreground/15 !text-navy-foreground dark:bg-emergency/15 dark:!text-emergency" }}
          >
            {l.label}
          </Link>
        ))}
        <AccountControl />
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy py-8 text-center text-sm text-navy-foreground/70 dark:border-t dark:border-border dark:bg-card/70 dark:text-muted-foreground">
      <p className="font-display font-semibold text-navy-foreground dark:text-foreground">Life Link</p>
      <p className="mt-1">A first-year Design Thinking project · Educational prototype only.</p>
      <p className="mt-1">In a real emergency, call your local emergency number (112 in India).</p>
    </footer>
  );
}
