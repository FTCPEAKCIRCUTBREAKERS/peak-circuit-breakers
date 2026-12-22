import { Link } from "react-router-dom";
import { ArrowRight, Bot, Code2, Users, type LucideIcon } from "lucide-react";
import { HeroScene } from "../components/HeroScene";
import { useContent } from "../context/ContentContext";
import { settingValue } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";
import teamLogo from "../assets/images/team-logo.png";

function FeatureCard({ to, icon: Icon, title, desc }: { to: string; icon: LucideIcon; title: string; desc: string }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-border/50 bg-card-gradient p-8 transition-all duration-300 hover:border-primary/50 border-glow"
    >
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20 transition-all duration-300 group-hover:glow">
        <Icon className="text-primary" size={28} aria-hidden="true" />
      </div>
      <h2 className="mb-3 font-display text-2xl font-bold text-foreground">{title}</h2>
      <p className="mb-4 text-muted-foreground">{desc}</p>
      <span className="inline-flex items-center gap-2 font-display text-sm uppercase tracking-wider text-primary">
        Explore {title} <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}

function Segments() {
  const { data } = useContent();
  const segments: any[] = settingValue(data, "home_segments").segments || [];
  if (!segments.length) return null;
  return (
    <>
      {segments.map((segment, index) => (
        <section
          key={segment.id || index}
          className={`border-t border-border/50 py-20 ${index % 2 === 1 ? "bg-card/30" : ""}`}
        >
          <div className="container">
            {segment.heading && (
              <h2 className="mb-6 text-center font-display text-3xl font-bold text-foreground md:text-4xl">
                {segment.heading}
              </h2>
            )}
            {segment.type === "text" && (
              <p className="mx-auto max-w-3xl whitespace-pre-line text-center text-lg leading-relaxed text-muted-foreground">
                {segment.body}
              </p>
            )}
            {segment.type === "image" && (
              <figure className="mx-auto max-w-4xl">
                {segment.url && (
                  <img
                    src={assetUrl(segment.url)}
                    alt={segment.caption || segment.heading || "Team photo"}
                    className="w-full rounded-2xl border border-border/50"
                  />
                )}
                {segment.caption && (
                  <figcaption className="mt-3 text-center text-sm text-muted-foreground">{segment.caption}</figcaption>
                )}
              </figure>
            )}
            {segment.type === "stats" && (
              <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-4">
                {(segment.items || []).map((item: any, i: number) => (
                  <div key={i} className="rounded-2xl border border-border/50 bg-card-gradient p-6 text-center">
                    <div className="text-gradient font-display text-3xl font-bold md:text-4xl">{item.value}</div>
                    <div className="mt-2 text-sm uppercase tracking-wider text-muted-foreground">{item.label}</div>
                  </div>
                ))}
              </div>
            )}
            {segment.type === "cta" && (
              <div className="mx-auto max-w-3xl text-center">
                {segment.body && <p className="mb-8 text-muted-foreground">{segment.body}</p>}
                {segment.href && (
                  <a
                    href={segment.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glow inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 font-display font-semibold text-primary-foreground transition-all duration-300 hover:glow-strong"
                  >
                    {segment.label || "Learn more"}
                  </a>
                )}
              </div>
            )}
          </div>
        </section>
      ))}
    </>
  );
}

export function HomePage() {
  const { data } = useContent();
  const home = settingValue(data, "home");
  usePageMeta(
    "Peak Circuit Breakers · FTC Team #32174",
    "Peak Circuit Breakers — FTC Team #32174 from Fort Smith. Robots, code, and every season we've built at the PEAK Innovation Center.",
  );

  return (
    <>
      <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-hero">
        <div className="grid-pattern absolute inset-0 opacity-30" aria-hidden="true" />
        <HeroScene className="opacity-70" />
        <div className="absolute left-1/4 top-1/4 h-64 w-64 animate-float rounded-full bg-primary/20 blur-[100px]" aria-hidden="true" />
        <div
          className="absolute bottom-1/4 right-1/4 h-96 w-96 animate-float rounded-full bg-primary/10 blur-[120px]"
          style={{ animationDelay: "-3s" }}
          aria-hidden="true"
        />
        <div className="container relative z-10 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 translate-y-0 opacity-0 animate-slide-up">
              <img src={teamLogo} alt="Peak Circuit Breakers team logo" className="mx-auto h-24 md:h-32" />
            </div>
            <div className="opacity-0 animate-slide-up" style={{ animationDelay: "0.05s" }}>
              <span className="glow mb-8 inline-block rounded-full border border-primary/50 px-4 py-2 font-display text-sm uppercase tracking-widest text-primary">
                FTC Team #32174
              </span>
            </div>
            <h1
              className="mb-8 font-display text-5xl font-bold opacity-0 animate-slide-up md:text-7xl lg:text-8xl"
              style={{ animationDelay: "0.1s" }}
            >
              <span className="text-foreground">PEAK</span>
              <br />
              <span className="text-gradient">CIRCUIT BREAKERS</span>
              <span className="mt-4 block text-lg font-semibold tracking-widest text-muted-foreground md:text-2xl">
                FTC ROBOTICS TEAM #32174
              </span>
            </h1>
            <p
              className="mx-auto mb-12 max-w-2xl text-xl text-muted-foreground opacity-0 animate-slide-up md:text-2xl"
              style={{ animationDelay: "0.2s" }}
            >
              {home.hero_tagline || "Building the future, one robot at a time."}
            </p>
            <div
              className="flex flex-col justify-center gap-4 opacity-0 animate-slide-up sm:flex-row"
              style={{ animationDelay: "0.3s" }}
            >
              <Link
                to="/team"
                className="glow inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 font-display font-semibold text-primary-foreground transition-all duration-300 hover:scale-105 hover:glow-strong"
              >
                Meet the Team <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link
                to="/robot"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card/50 px-8 py-4 font-display font-semibold text-foreground transition-all duration-300 hover:border-primary/50 hover:bg-card"
              >
                View Our Robot
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-border/50 py-24">
        <div className="container">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <FeatureCard to="/team" icon={Users} title="The Team" desc="Meet the members driving our success on and off the field." />
            <FeatureCard to="/robot" icon={Bot} title="Our Robot" desc="Explore the engineering behind our competition robot." />
            <FeatureCard to="/coding" icon={Code2} title="Our Code" desc="Discover the software powering our autonomous systems." />
          </div>
        </div>
      </section>

      {home.sponsor_name && (
        <section className="border-t border-border/50 py-16">
          <div className="container text-center">
            <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">Our Sponsor</span>
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground md:text-3xl">{home.sponsor_name}</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">{home.sponsor_description}</p>
          </div>
        </section>
      )}

      {home.mission && (
        <section className="border-t border-border/50 bg-card/30 py-24">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">Our Mission</span>
              <h2 className="mb-8 font-display text-3xl font-bold text-foreground md:text-5xl">
                Engineering <span className="text-gradient">Excellence</span>
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{home.mission}</p>
            </div>
          </div>
        </section>
      )}

      <Segments />
    </>
  );
}
