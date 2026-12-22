import { useState } from "react";
import { Bot, Camera, Cog, Cpu, History, Wrench, Zap, type LucideIcon } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import type { Program, Tag } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";
import robotPhoto from "../assets/images/robot-photo.png";

const iconMap: Record<string, LucideIcon> = { Cog, Cpu, Camera, Bot, Zap, Wrench };

export function SeasonsPage() {
  const { data } = useContent();
  const archived = data.seasons.filter((season) => season.is_archived);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = archived.find((season) => season.id === selectedId) || archived[0];
  const specs = selected ? data.robot_specs.filter((spec) => spec.season_id === selected.id) : [];
  const subsystems = selected ? data.subsystems.filter((item) => item.season_id === selected.id) : [];
  const programs = selected ? data.programs.filter((item) => item.season_id === selected.id) : [];
  const tagMap: Map<string, Tag> = new Map(data.tags.map((tag) => [tag.id, tag]));
  usePageMeta(
    "Past Seasons · Peak Circuit Breakers FTC #32174",
    "Archive of every FTC season for Peak Circuit Breakers Team #32174 — robots, code, awards, and stories.",
  );

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <History size={14} aria-hidden="true" /> Archive
          </>
        }
        title={
          <>
            PAST <span className="text-gradient">SEASONS</span>
          </>
        }
        subtitle="A record of every build. Every iteration. Every lesson that shaped who we are today."
      />

      {archived.length === 0 ? (
        <section className="border-t border-border/50 py-24 text-center">
          <div className="container">
            <p className="text-muted-foreground">
              No archived seasons yet. Our current build is our first — check back after the season wraps.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="sticky top-20 z-30 border-t border-border/50 bg-background/85 py-8 backdrop-blur-xl">
            <div className="container flex gap-2 overflow-x-auto">
              {archived.map((season) => (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => setSelectedId(season.id)}
                  className={`whitespace-nowrap rounded-full border px-5 py-2.5 font-display text-sm uppercase tracking-wider transition-all ${
                    selected?.id === season.id
                      ? "glow border-primary bg-primary text-primary-foreground"
                      : "border-border/50 bg-card/50 text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  {season.year} · {season.name}
                </button>
              ))}
            </div>
          </section>

          {selected && (
            <section className="border-t border-border/50 py-24">
              <div className="container">
                <div className="mb-16 grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
                  <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-border/50 bg-card-gradient border-glow">
                    <img src={robotPhoto} alt={selected.name} className="h-full w-full object-cover opacity-90" />
                  </div>
                  <div>
                    <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">
                      {selected.name} · {selected.year}
                    </span>
                    <h2 className="mb-6 font-display text-4xl font-bold text-foreground md:text-5xl">
                      {selected.hero_title || "Legacy Build"}
                    </h2>
                    <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
                      {selected.hero_description || "Season details preserved for our team archive."}
                    </p>
                    {specs.length > 0 && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {specs.map((spec) => {
                          const Icon = iconMap[spec.icon || "Cog"] || Cog;
                          return (
                            <div key={spec.id} className="rounded-xl border border-border/50 bg-card p-4">
                              <Icon className="mb-2 text-primary" size={22} aria-hidden="true" />
                              <p className="text-xs uppercase tracking-wider text-muted-foreground">{spec.label}</p>
                              <p className="font-display font-bold text-foreground">{spec.value}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {subsystems.length > 0 && (
                  <div className="mb-16">
                    <h3 className="mb-8 font-display text-2xl font-bold text-foreground">Subsystems</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                      {subsystems.map((subsystem) => {
                        const Icon = iconMap[subsystem.icon || "Cog"] || Cog;
                        return (
                          <div key={subsystem.id} className="rounded-2xl border border-border/50 bg-card-gradient p-6">
                            <Icon className="mb-4 text-primary" size={26} aria-hidden="true" />
                            <h4 className="mb-2 font-display text-lg font-bold text-foreground">{subsystem.title}</h4>
                            <p className="text-sm text-muted-foreground">{subsystem.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {programs.length > 0 && (
                  <div>
                    <h3 className="mb-8 font-display text-2xl font-bold text-foreground">Programs Shipped</h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {programs.map((program: Program) => (
                        <div key={program.id} className="rounded-xl border border-border/50 bg-card p-6">
                          <p className="font-display text-lg font-bold text-foreground">{program.title}</p>
                          {program.filename && (
                            <p className="mt-0.5 font-mono text-xs text-primary">{program.filename}</p>
                          )}
                          {program.description && (
                            <p className="mt-2 text-sm text-muted-foreground">{program.description}</p>
                          )}
                          {(program.tag_ids || []).length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {(program.tag_ids || []).map((id) => {
                                const tag = tagMap.get(id);
                                if (!tag) return null;
                                return (
                                  <span
                                    key={id}
                                    className="rounded-full px-2 py-0.5 font-display text-[10px] uppercase"
                                    style={{ backgroundColor: `${tag.color}30`, color: tag.color }}
                                  >
                                    {tag.name}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
