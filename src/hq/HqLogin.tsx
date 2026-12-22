import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Shield } from "lucide-react";
import { useHqAuth } from "./HqAuthContext";
import { Spinner } from "./ui";
import teamLogo from "../assets/images/team-logo.png";

export function HqLoginPage() {
  const { session, loading, signIn } = useHqAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [exec, setExec] = useState(false);
  const [execCode, setExecCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <Spinner label="Checking sign in..." />;
  if (session) return <Navigate to="/hq" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (exec && !execCode.trim()) {
      setError("Enter the executive code.");
      return;
    }
    setSubmitting(true);
    try {
      await signIn(name.trim(), code, exec ? execCode : "");
      navigate("/hq", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-background p-4 sm:p-6">
      <div className="grid-pattern pointer-events-none fixed inset-0 opacity-[0.08]" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-2xl border border-border/60 bg-card-gradient p-6 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <Link to="/" aria-label="Peak Circuit Breakers home" className="inline-block">
            <img src={teamLogo} alt="Peak Circuit Breakers" className="mx-auto h-20 w-auto" />
          </Link>
          <h1 className="mt-5 font-display text-2xl font-bold tracking-wide">
            TEAM <span className="text-gradient">HQ</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Peak Circuit Breakers · #32174</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="hq-name" className="mb-1.5 block text-sm font-semibold text-foreground">
              Your Name
            </label>
            <input
              id="hq-name"
              className="hq-input py-3"
              placeholder="Enter your name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="hq-code" className="mb-1.5 block text-sm font-semibold text-foreground">
              Team Code
            </label>
            <input
              id="hq-code"
              type="password"
              className="hq-input py-3"
              placeholder="••••••••"
              autoComplete="current-password"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-foreground">
            <input
              type="checkbox"
              checked={exec}
              onChange={(event) => setExec(event.target.checked)}
              className="h-4 w-4 accent-[hsl(var(--primary))]"
            />
            <Shield size={14} className="text-primary" aria-hidden="true" />
            Sign in as Executive
          </label>

          {exec && (
            <div className="animate-enter">
              <label htmlFor="hq-exec-code" className="mb-1.5 block text-sm font-semibold text-foreground">
                Executive Code
              </label>
              <input
                id="hq-exec-code"
                type="password"
                className="hq-input py-3"
                placeholder="Enter the executive code"
                value={execCode}
                onChange={(event) => setExecCode(event.target.value)}
                required
              />
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="glow flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:glow-strong disabled:opacity-60"
          >
            {submitting && <Loader2 size={15} className="animate-spin" />}
            Enter HQ
          </button>
        </form>

        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft size={14} aria-hidden="true" /> Back to public site
        </Link>
      </div>
    </div>
  );
}
