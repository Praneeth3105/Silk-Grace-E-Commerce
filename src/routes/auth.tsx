import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import { Lock, Mail, User } from "lucide-react";

type Search = { redirect?: string };

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Maaya" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
  }),
  component: AuthPage,
});

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(72),
});
const signUpSchema = signInSchema.extend({
  fullName: z.string().trim().min(2, "Tell us your name").max(80),
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });

  // If already signed in, leave the auth page
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: safeRedirect(redirect) });
    });
  }, [navigate, redirect]);

  const onChange = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        const parsed = signInSchema.safeParse(form);
        if (!parsed.success) { toast(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email, password: parsed.data.password,
        });
        if (error) { toast(error.message); return; }
        toast("Welcome back");
        navigate({ to: safeRedirect(redirect) });
      } else if (mode === "signup") {
        const parsed = signUpSchema.safeParse(form);
        if (!parsed.success) { toast(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { full_name: parsed.data.fullName },
          },
        });
        if (error) { toast(error.message); return; }
        toast("Account created. You can sign in now.");
        setMode("signin");
      } else {
        const emailParsed = z.string().trim().email().safeParse(form.email);
        if (!emailParsed.success) { toast("Enter a valid email"); return; }
        const { error } = await supabase.auth.resetPasswordForEmail(emailParsed.data, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) { toast(error.message); return; }
        toast("Password reset link sent. Check your email.");
        setMode("signin");
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="text-center">
        <Link to="/" className="font-display text-3xl">Maaya</Link>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Heritage Sarees</p>
      </div>

      <div className="mt-10 rounded-lg border border-border bg-card p-7 shadow-[var(--shadow-luxe)]">
        <div className="flex rounded-full bg-secondary p-1 text-xs font-semibold uppercase tracking-wider">
          {(["signin", "signup"] as const).map(m => (
            <button
              key={m} type="button" onClick={() => setMode(m)}
              className={`flex-1 rounded-full py-2 transition ${mode === m ? "bg-ink text-cream" : "text-foreground/70"}`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <Field icon={User} label="Full name" value={form.fullName} onChange={onChange("fullName")} autoComplete="name" />
          )}
          <Field icon={Mail} label="Email" type="email" value={form.email} onChange={onChange("email")} autoComplete="email" />
          {mode !== "forgot" && (
            <Field icon={Lock} label="Password" type="password" value={form.password} onChange={onChange("password")} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
          )}

          <button
            type="submit" disabled={loading}
            className="w-full rounded-full bg-ink py-3 text-sm font-semibold uppercase tracking-wider text-cream hover:shadow-[var(--shadow-luxe)] disabled:opacity-60"
          >
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </button>

          {mode === "signin" && (
            <button type="button" onClick={() => setMode("forgot")} className="block w-full text-center text-xs text-muted-foreground underline">
              Forgot password?
            </button>
          )}
          {mode === "forgot" && (
            <button type="button" onClick={() => setMode("signin")} className="block w-full text-center text-xs text-muted-foreground underline">
              Back to sign in
            </button>
          )}
        </form>

        <p className="mt-5 text-center text-[11px] text-muted-foreground">
          By continuing you agree to Maaya's terms & privacy policy.
        </p>
      </div>

      <Link to="/" className="mt-6 text-center text-xs underline text-muted-foreground">← Back to store</Link>
    </div>
  );
}

function Field({ icon: Icon, label, ...props }: { icon: any; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          {...props}
          required
          className="w-full rounded-md border border-border bg-background py-2.5 pl-10 pr-3 text-sm focus:border-[var(--gold)] focus:outline-none"
        />
      </div>
    </label>
  );
}

// Allow only relative same-origin redirects.
function safeRedirect(r: string | undefined): string {
  if (!r) return "/";
  try {
    const u = new URL(r, window.location.origin);
    if (u.origin !== window.location.origin) return "/";
    return u.pathname + u.search;
  } catch { return "/"; }
}
