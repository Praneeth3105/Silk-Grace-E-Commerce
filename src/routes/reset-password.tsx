import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Lock } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password — Maaya" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Supabase recovery link sets a session via hash fragment; wait for it.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast("Password must be at least 6 characters"); return; }
    if (password !== confirm) { toast("Passwords do not match"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { toast(error.message); return; }
    toast("Password updated. Please sign in.");
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="text-center">
        <Link to="/" className="font-display text-3xl">Maaya</Link>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Reset Password</p>
      </div>

      <div className="mt-10 rounded-lg border border-border bg-card p-7 shadow-[var(--shadow-luxe)]">
        {!ready ? (
          <p className="text-center text-sm text-muted-foreground">
            Open the reset link from your email to continue.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <Field label="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Field label="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <button
              type="submit" disabled={loading}
              className="w-full rounded-full bg-ink py-3 text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)] disabled:opacity-60"
            >
              {loading ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
      </div>

      <Link to="/auth" className="mt-6 text-center text-xs underline text-muted-foreground">← Back to sign in</Link>
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          {...props}
          type="password"
          required
          className="w-full rounded-md border border-border bg-background py-2.5 pl-10 pr-3 text-sm focus:border-[var(--gold)] focus:outline-none"
        />
      </div>
    </label>
  );
}
