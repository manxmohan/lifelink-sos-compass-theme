import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, LogOut, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAccount } from "./AuthProvider";
import { Button } from "./ui/button";
import { supabase } from "@/integrations/supabase/client";

export function AccountControl() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    setBusy(true); setError("");
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const result = await supabase.auth.signOut();
      if (result.error) throw result.error;
      await navigate({ to: "/auth", replace: true });
    } catch { setError("Couldn't sign out. Try again."); }
    finally { setBusy(false); }
  }
  if (loading) return <span className="grid h-9 w-9 place-items-center" aria-label="Loading account"><Loader2 className="h-4 w-4 animate-spin" /></span>;
  return <div className="shrink-0">
    {user ? <Button variant="ghost" className="whitespace-nowrap" disabled={busy} onClick={signOut} title={user.email}><LogOut /> {busy ? "Signing out…" : "Sign out"}</Button> : <Button asChild variant="ghost" className="whitespace-nowrap"><Link to="/auth"><LogIn /> Login</Link></Button>}
    {error && <p role="alert" className="text-xs text-accent dark:text-destructive">{error}</p>}
  </div>;
}
