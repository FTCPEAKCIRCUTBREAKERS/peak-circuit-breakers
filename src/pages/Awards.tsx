import { ExternalLink, Trophy } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

const placementOrder: Record<string, number> = {
  "1st Place": 1,
  Winner: 1,
  Champion: 1,
  "2nd Place": 2,
  Finalist: 2,
  "3rd Place": 3,
};

export function AwardsPage() {
  const { data } = useContent();
  const awards = [...data.awards].sort((a, b) => {
    const orderA = placementOrder[a.placement || ""] ?? 99;
    const orderB = placementOrder[b.placement || ""] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return (a.display_order ?? 0) - (b.display_order ?? 0);
  });
  usePageMeta(
    "Awards & Achievements — Peak Circuit Breakers #32174",
    "Trophy case for FTC Team 32174 Peak Circuit Breakers — awards, placements, and season highlights.",
  );

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Trophy size={14} aria-hidden="true" /> Trophy Case
          </>
        }
        title={
          <>
            AWARDS & <span className="text-gradient">ACHIEVEMENTS</span>
          </>
        }
        subtitle="Every trophy is earned. Every placement, a lesson. Every recognition, a milestone in our story."
      />

      <section className="border-t border-border/50 py-20">
        <div className="container">
          {awards.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">No awards recorded yet.</div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {awards.map((award) => (
                <article
                  key={award.id}
                  className="group relative overflow-hidden rounded-3xl border border-border/50 bg-card-gradient p-6 transition-all duration-500 hover:border-primary/50"
                >
                  <div
                    className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl transition-all group-hover:bg-primary/20"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    {award.photo_url && (
                      <div className="mb-5 aspect-video overflow-hidden rounded-2xl bg-secondary/40">
                        <img
                          src={assetUrl(award.photo_url)}
                          alt={award.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <Trophy className="mb-3 text-primary" size={26} aria-hidden="true" />
                    <div className="mb-2 font-display text-xs uppercase tracking-widest text-primary">
                      {award.placement || "Recognition"}
                    </div>
                    <h2 className="mb-2 font-display text-2xl font-bold leading-tight text-foreground">{award.name}</h2>
                    {award.event && <div className="mb-3 text-sm text-muted-foreground">{award.event}</div>}
                    {award.description && (
                      <p className="mb-4 text-sm leading-relaxed text-muted-foreground/90">{award.description}</p>
                    )}
                    {award.ftc_events_url && (
                      <a
                        href={award.ftc_events_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-wider text-primary hover:underline"
                      >
                        FTC Events <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
