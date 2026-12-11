import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin sign in — Méntämark" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    if (!email || password.length < 8) {
      setMsg({ kind: "error", text: "Enter your email and a password of at least 8 characters." });
      return;
    }
    setStatus("loading");
    setMsg(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setStatus("idle");
      if (error) {
        setMsg({ kind: "error", text: error.message });
        return;
      }
      navigate({ to: "/admin", replace: true });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      setStatus("idle");
      if (error) {
        setMsg({ kind: "error", text: error.message });
        return;
      }
      setMsg({ kind: "info", text: "Check your email to confirm your account, then sign in." });
    }
  }

  return (
    <div className="min-h-dvh-safe flex items-center justify-center bg-ink px-s3 text-ink-foreground">
      <div className="w-full max-w-sm">
        <p className="eyebrow text-signal">Méntämark CMS</p>
        <h1 className="display mt-s2 text-4xl">
          {mode === "signin" ? "Sign in" : "Create account"}
        </h1>
        <form onSubmit={onSubmit} className="mt-s4 space-y-s2" noValidate>
          <div>
            <label htmlFor="email" className="eyebrow mb-2 block text-ink-muted">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="field"
              disabled={status === "loading"}
            />
          </div>
          <div>
            <label htmlFor="password" className="eyebrow mb-2 block text-ink-muted">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              className="field"
              disabled={status === "loading"}
            />
          </div>
          {msg && (
            <p
              role={msg.kind === "error" ? "alert" : "status"}
              className={msg.kind === "error" ? "text-sm text-destructive" : "text-sm text-signal"}
            >
              {msg.text}
            </p>
          )}
          <button
            type="submit"
            className="btn btn-signal w-full"
            disabled={status === "loading"}
            aria-busy={status === "loading"}
          >
            {status === "loading"
              ? "Please wait…"
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
        <button
          type="button"
          className="link-underline mt-s3 text-sm text-ink-muted"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMsg(null);
          }}
        >
          {mode === "signin" ? "Need an account? Create one" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
