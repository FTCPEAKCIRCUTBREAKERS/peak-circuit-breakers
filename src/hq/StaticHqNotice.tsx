import { Link } from "react-router-dom";
import { ArrowLeft, Server } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta";
import { REPO_URL } from "../lib/config";

const CODE = "rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground";

export function StaticHqNotice() {
  usePageMeta(
    "Team HQ needs a hosted server · Peak Circuit Breakers",
    "Team HQ is not connected on this static copy of the site.",
    true,
  );

  return (
    <section className="py-20 sm:py-28">
      <div className="container max-w-2xl">
        <div className="rounded-2xl border border-border/60 bg-card-gradient p-8 text-center shadow-xl sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20">
            <Server className="text-primary" size={28} aria-hidden="true" />
          </div>
          <p className="mb-2 font-display text-xs uppercase tracking-[0.2em] text-primary">Team HQ</p>
          <h1 className="font-display text-3xl font-bold">Team HQ needs a hosted server</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            This site is hosted as static files on GitHub Pages. GitHub Pages cannot run the server that checks your Team Code
            and saves changes, so sign-in is off in this build. All public pages still work.
          </p>
          <div className="mx-auto mt-6 max-w-xl rounded-xl border border-border/50 bg-background/60 p-4 text-left text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Connect the hosted Team HQ API</p>
            <p className="mt-1.5 leading-relaxed">
              Set the <code className={CODE}>VITE_API_URL</code> repository variable to your hosted Team HQ address and redeploy.
              To run the included Node server on your computer instead, run <code className={CODE}>npm install</code> and then{" "}
              <code className={CODE}>npm start</code>, then open <code className={CODE}>http://localhost:3000/hq</code>.
            </p>
          </div>
          {REPO_URL && (
            <p className="mt-4 text-sm text-muted-foreground">
              Want Team HQ online? Read the hosting guide in the{" "}
              <a
                href={`${REPO_URL}#hosted-team-hq-api`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline hover:no-underline"
              >
                project README
              </a>
              .
            </p>
          )}
          <Link
            to="/"
            className="glow mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-display text-sm font-semibold text-primary-foreground transition hover:glow-strong"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Back to the public site
          </Link>
        </div>
      </div>
    </section>
  );
}
