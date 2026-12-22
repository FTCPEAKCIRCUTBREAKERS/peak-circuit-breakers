import { Link } from "react-router-dom";
import { Bot, Camera, Cog, Cpu, History, Orbit, Wrench, Zap, Box, ExternalLink, type LucideIcon } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import { settingValue } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";
import robotPhoto from "../assets/images/robot-photo.png";

const iconMap: Record<string, LucideIcon> = { Cog, Cpu, Camera, Bot, Zap, Wrench, Orbit };

export function RobotPage() {
  const { data } = useContent();
  const season =
    data.seasons.find((s) => s.is_current) || data.seasons.find((s) => s.is_archived) || data.seasons[0];
  const specs = season ? data.robot_specs.filter((s) => s.season_id === season.id) : [];
  const subsystems = season ? data.subsystems.filter((s) => s.season_id === season.id) : [];
  const robot3d = settingValue<{ url?: string }>(data, "robot_3d");
  usePageMeta(
    "Our Robot · Peak Circuit Breakers FTC #32174",
    "Engineering details, subsystems, and a 3D viewer for the Peak Circuit Breakers competition robot.",
  );

  const titleWords = (season?.hero_title || "Our Robot").split(" ");
  const lastWord = titleWords.slice(-1).join(" ");
  const firstWords = titleWords.slice(0, -1).join(" ");

  return (
    <>
      <PageHero
        eyebrow="Engineering"
        title={
          <>
            OUR <span className="text-gradient">ROBOT</span>
          </>
        }
        subtitle={`Peak Circuit Breakers (Team #32174) — ${season?.hero_description || "Season details coming soon."}`}
      >
        <Link
          to="/seasons"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-4 py-2 font-display text-sm uppercase tracking-wider text-muted-foreground transition hover:border-primary/50 hover:text-primary"
        >
          <History size={14} aria-hidden="true" /> Browse Past Seasons
        </Link>
      </PageHero>

      {season ? (
        <>
          <section className="border-t border-border/50 py-24">
            <div className="container">
              <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-border/50 bg-card-gradient border-glow">
                  <img
                    src={robotPhoto}
                    alt="Peak Circuit Breakers competition robot"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">
                    {season.name} · {season.year}
                  </span>
                  <h2 className="mb-6 font-display text-4xl font-bold text-foreground md:text-5xl">
                    {firstWords} <span className="text-gradient">{lastWord}</span>
                  </h2>
                  {season.hero_description && (
                    <p className="mb-8 text-lg leading-relaxed text-muted-foreground">{season.hero_description}</p>
                  )}
                  {specs.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {specs.map((spec) => {
                        const Icon = iconMap[spec.icon || "Cog"] || Cog;
                        return (
                          <div key={spec.id} className="rounded-xl border border-border/50 bg-card p-4">
                            <Icon className="mb-2 text-primary" size={24} aria-hidden="true" />
                            <p className="text-sm text-muted-foreground">{spec.label}</p>
                            <p className="font-display font-bold text-foreground">{spec.value}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden border-t border-border/50 py-24">
            <div
              className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[140px]"
              aria-hidden="true"
            />
            <div className="container relative">
              <div className="mb-12 text-center">
                <span className="mb-4 inline-flex items-center gap-2 font-display text-sm uppercase tracking-widest text-primary">
                  <Orbit size={14} aria-hidden="true" /> Immersive
                </span>
                <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                  Explore in <span className="text-gradient">3D</span>
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
                  A photoreal Gaussian-splat capture of our competition robot. Orbit, zoom, and inspect every subsystem in
                  real time.
                </p>
              </div>
              <div className="mx-auto max-w-5xl">
                {robot3d.url ? (
                  <a
                    href={robot3d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/50 bg-card-gradient border-glow p-8 text-center transition hover:border-primary/60"
                  >
                    <Orbit className="mb-3 text-primary" size={44} aria-hidden="true" />
                    <p className="mb-1 font-display text-lg text-foreground">3D Robot Viewer</p>
                    <p className="max-w-md text-sm text-muted-foreground">
                      Open the interactive Gaussian-splat or GLB model for this season in a new tab.
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-wider text-primary">
                      Open 3D model <ExternalLink size={12} aria-hidden="true" />
                    </span>
                  </a>
                ) : (
                  <div className="grid aspect-video w-full place-items-center rounded-2xl border border-dashed border-border/60 bg-card-gradient p-8 text-center">
                    <div>
                      <Box className="mx-auto mb-3 text-primary" size={40} aria-hidden="true" />
                      <p className="mb-1 font-display text-lg text-foreground">3D Robot Viewer</p>
                      <p className="max-w-md text-sm text-muted-foreground">
                        Executives can add a Gaussian splat (.splat / .ply) or GLB URL in Team HQ → Edit Robot to make the
                        robot explorable in 3D.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {subsystems.length > 0 && (
            <section className="border-t border-border/50 py-24">
              <div className="container">
                <div className="mb-16 text-center">
                  <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">
                    Components
                  </span>
                  <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                    Robot <span className="text-gradient">Subsystems</span>
                  </h2>
                </div>
                <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                  {subsystems.map((subsystem) => {
                    const Icon = iconMap[subsystem.icon || "Cog"] || Cog;
                    return (
                      <div key={subsystem.id} className="rounded-2xl border border-border/50 bg-card-gradient p-8">
                        <div
                          className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20"
                          aria-hidden="true"
                        >
                          <Icon className="text-primary" size={28} />
                        </div>
                        <h3 className="mb-3 font-display text-xl font-bold text-foreground">{subsystem.title}</h3>
                        <p className="text-muted-foreground">{subsystem.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="py-24 text-center">
          <p className="text-muted-foreground">No season data yet.</p>
        </section>
      )}
    </>
  );
}
