import { createFileRoute } from "@tanstack/react-router";
import { BellRing, Pencil, Phone, Plus, Star, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { DemoNotice, PageHeader } from "@/components/PageHeader";
import type { Contact } from "@/lib/sample-data";
import { useContacts } from "@/lib/use-saved-data";

export const Route = createFileRoute("/contacts")({
  head: () => ({
    meta: [
      { title: "Emergency Contacts — Life Link" },
      { name: "description", content: "Trusted contacts that Life Link notifies during an emergency." },
      { property: "og:title", content: "Emergency Contacts — Life Link" },
      { property: "og:description", content: "Trusted contacts that Life Link notifies during an emergency." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactsPage,
});

const inputClass = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";
const blank: Contact = { name: "", relation: "", phone: "" };

// Form used for both adding and editing a contact.
function ContactForm({ initial, onSave, onCancel }: { initial: Contact; onSave: (c: Contact) => void; onCancel: () => void }) {
  const [c, setC] = useState(initial);
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (c.name.trim() && c.phone.trim()) onSave(c); }}
      className="animate-fade-up rounded-3xl border border-border bg-card p-5 shadow-card"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">Name<input required className={inputClass} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></label>
        <label className="text-sm font-medium">Relation<input className={inputClass} value={c.relation} onChange={(e) => setC({ ...c, relation: e.target.value })} /></label>
        <label className="text-sm font-medium">Phone<input required type="tel" className={inputClass} value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></label>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!c.primary} onChange={(e) => setC({ ...c, primary: e.target.checked })} /> Primary contact</label>
      <div className="mt-4 flex gap-3">
        <button type="submit" className="rounded-full bg-emergency px-5 py-2 text-sm font-medium text-emergency-foreground hover:opacity-90">Save</button>
        <button type="button" onClick={onCancel} className="rounded-full border border-border px-5 py-2 text-sm font-medium hover:bg-muted">Cancel</button>
      </div>
    </form>
  );
}

function ContactsPage() {
  const [contacts, save, reset] = useContacts();
  const [notified, setNotified] = useState(false);
  const [called, setCalled] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | "new" | null>(null);

  const saveContact = (c: Contact) => {
    const next = editing === "new" ? [...contacts, c] : contacts.map((old, i) => (i === editing ? c : old));
    save(next);
    setEditing(null);
  };
  const remove = (i: number) => { if (confirm("Remove this contact?")) save(contacts.filter((_, j) => j !== i)); };

  return (
    <>
      <PageHeader icon={<Users className="h-3.5 w-3.5" />} eyebrow="Emergency Contacts" title="Your trusted circle" text="These people are alerted when you trigger an SOS. Your edits are saved on this device only." />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setNotified(true)} className="flex items-center gap-2 rounded-full bg-emergency px-6 py-3 font-medium text-emergency-foreground transition hover:opacity-90">
            <BellRing className="h-4 w-4" /> Notify all contacts (demo)
          </button>
          <button onClick={() => setEditing("new")} className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90">
            <Plus className="h-4 w-4" /> Add contact
          </button>
          <button onClick={reset} className="rounded-full border border-input px-5 py-3 text-sm font-medium hover:bg-muted">Reset to sample</button>
        </div>
        {notified && <p className="mt-4 animate-fade-up rounded-2xl bg-accent p-4 text-sm text-accent-foreground">Demo: all {contacts.length} contacts would receive your alert and location. No messages were sent.</p>}
        {editing === "new" && <div className="mt-6"><ContactForm initial={blank} onSave={saveContact} onCancel={() => setEditing(null)} /></div>}
        {contacts.length === 0 && editing !== "new" && <p className="mt-8 text-muted-foreground">No contacts yet. Add someone you trust.</p>}
        <div data-stagger className="mt-8 grid gap-5 sm:grid-cols-2">
          {contacts.map((c, i) =>
            editing === i ? (
              <ContactForm key={i} initial={c} onSave={saveContact} onCancel={() => setEditing(null)} />
            ) : (
              <div key={i} className="flex items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-card">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary font-display text-lg font-bold text-primary-foreground">
                  {c.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold">{c.name} {c.primary && <Star className="h-4 w-4 fill-emergency text-emergency" />}</p>
                  <p className="text-sm text-muted-foreground">{c.relation} · {c.phone}</p>
                  {called === i && <p className="text-xs text-accent-foreground">Demo — no call placed.</p>}
                </div>
                <button onClick={() => setEditing(i)} aria-label={`Edit ${c.name}`} className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-muted"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(i)} aria-label={`Remove ${c.name}`} className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground"><Trash2 className="h-4 w-4" /></button>
                <button onClick={() => setCalled(i)} aria-label={`Call ${c.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-success/15 text-success transition hover:bg-success hover:text-primary-foreground">
                  <Phone className="h-5 w-5" />
                </button>
              </div>
            ),
          )}
        </div>
      </section>
      <DemoNotice />
    </>
  );
}
