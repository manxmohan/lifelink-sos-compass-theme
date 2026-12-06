import type { ReactNode } from "react";

// Reusable title block used at the top of every inner page.
export function PageHeader({ eyebrow, title, text, icon }: { eyebrow: string; title: string; text: string; icon: ReactNode }) {
  return (
    <section className="bg-hero text-foreground dark:bg-emergency-grid dark:shadow-[inset_0_-1px_0_var(--border)]">
      <div className="page-header-content mx-auto max-w-6xl px-4 py-14">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wider text-foreground shadow-card dark:border-emergency/35 dark:bg-accent dark:text-accent-foreground dark:shadow-none">
          {icon} {eyebrow}
        </div>
        <h1 className="text-3xl font-bold md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{text}</p>
      </div>
    </section>
  );
}

export function DemoNotice() {
  return (
    <p className="mx-auto mt-6 max-w-6xl px-4 text-xs text-muted-foreground">
      ⚠️ Demo data only. Life Link is an educational prototype and does not contact real emergency services.
    </p>
  );
}
