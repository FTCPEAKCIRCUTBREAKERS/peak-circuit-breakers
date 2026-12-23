import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { usePageMeta } from "../hooks/usePageMeta";
import { API_BASE, HAS_API } from "../lib/config";

interface Board {
  code: string;
  event_label: string;
  event_date?: string | null;
  notes?: string;
}

export function AllianceBoardPage() {
  const { code = "" } = useParams<{ code: string }>();
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [teamNumber, setTeamNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  usePageMeta(board?.event_label ? `Alliance Strategy — ${board.event_label}` : "Alliance Strategy Board", "Collaborative strategy board for FTC alliance partners.", true);

  useEffect(() => {
    if (!HAS_API) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`${API_BASE}/alliance/${encodeURIComponent(code.toUpperCase())}`, { headers: { Accept: "application/json" } })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "Code invalid");
        if (!cancelled) setBoard(payload as Board);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "Code invalid");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const response = await fetch(`${API_BASE}/alliance/${encodeURIComponent(code.toUpperCase())}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team_number: Number(teamNumber), notes }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Submit failed");
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (!HAS_API) {
    return (
      <>
        <PageHero
          eyebrow="Alliance"
          title={
            <>
              STRATEGY <span className="text-gradient">BOARD</span>
            </>
          }
          subtitle="Alliance boards need a hosted Team HQ API."
        />
        <section className="py-16">
          <div className="container max-w-2xl">
            <div className="rounded-2xl border border-border/50 bg-card-gradient p-8 text-center sm:p-10">
              <h2 className="font-display text-2xl font-bold">Board not available here</h2>
              <p className="mt-2 text-muted-foreground">
                This site is hosted as static files. Alliance boards are made in Team HQ and need a hosted API. Set{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">VITE_API_URL</code>{" "}
                when building the site, or run the included Node server with{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">npm start</code>.
              </p>
              <Link
                to="/"
                className="glow mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:glow-strong"
              >
                <ArrowLeft size={15} aria-hidden="true" /> Back to home
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  if (loading) {
    return (
      <div className="container pb-20 pt-16">
        <div className="h-8 w-64 animate-pulse rounded bg-secondary" />
      </div>
    );
  }

  if (error && !board) {
    return (
      <div className="container pb-20 pt-16">
        <div className="mx-auto max-w-lg rounded-lg border border-border/50 bg-card p-10 text-center shadow-sm">
          <h1 className="mb-2 font-display text-2xl font-bold">Code invalid</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!board) return null;

  return (
    <>
      <PageHero
        eyebrow="Alliance"
        title={
          <>
            STRATEGY <span className="text-gradient">BOARD</span>
          </>
        }
        subtitle={
          <>
            {board.event_label} · Code <span className="font-display tracking-widest text-primary">{board.code}</span>
          </>
        }
      />
      <section className="py-16">
        <div className="container max-w-2xl">
          {sent ? (
            <div className="rounded-2xl border border-primary/40 bg-card-gradient p-10 text-center">
              <CheckCircle2 className="mx-auto mb-3 text-primary" size={48} aria-hidden="true" />
              <h2 className="font-display text-3xl font-bold">Strategy sent!</h2>
              <p className="mt-2 text-muted-foreground">Peak Circuit Breakers will review before your match.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border/50 bg-card-gradient p-6 sm:p-8">
              {board.notes && <p className="text-sm leading-relaxed text-muted-foreground">{board.notes}</p>}
              <div>
                <label htmlFor="alliance-team" className="hq-label">
                  Your team number
                </label>
                <input
                  id="alliance-team"
                  className="hq-input"
                  inputMode="numeric"
                  required
                  value={teamNumber}
                  onChange={(event) => setTeamNumber(event.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="e.g. 12345"
                />
              </div>
              <div>
                <label htmlFor="alliance-notes" className="hq-label">
                  Strategy notes
                </label>
                <textarea
                  id="alliance-notes"
                  className="hq-input min-h-36"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Starting position, autonomous plan, shared game pieces, endgame plan..."
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="glow inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:glow-strong disabled:opacity-60"
              >
                <Send size={15} aria-hidden="true" /> {sending ? "Sending..." : "Submit Strategy"}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
