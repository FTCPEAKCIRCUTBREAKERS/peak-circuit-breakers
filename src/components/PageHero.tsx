import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, subtitle, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border/50 bg-hero py-24">
      <div className="grid-pattern absolute inset-0 opacity-20" aria-hidden="true" />
      <div
        className="absolute left-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-primary/10 blur-[150px]"
        aria-hidden="true"
      />
      <div className="container relative z-10">
        <div className="max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-2 font-display text-sm uppercase tracking-widest text-primary">
            {eyebrow}
          </span>
          <h1 className="mb-6 font-display text-5xl font-bold text-foreground md:text-7xl">{title}</h1>
          {subtitle && <div className="text-xl text-muted-foreground">{subtitle}</div>}
          {children}
        </div>
      </div>
    </section>
  );
}
