import { Code2, Lock, Star } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import type { Program, Tag } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";

function CodeSnippet({ program }: { program: Program }) {
  return (
    <div className="select-none overflow-hidden rounded-2xl border border-border/50 bg-card">
      <div className="flex items-center gap-2 border-b border-border/50 bg-secondary/50 px-4 py-3">
        <div className="h-3 w-3 rounded-full bg-destructive/50" />
        <div className="h-3 w-3 rounded-full bg-[hsl(45,80%,50%)] opacity-50" />
        <div className="h-3 w-3 rounded-full bg-[hsl(120,50%,45%)] opacity-50" />
        <span className="ml-4 font-mono text-sm text-muted-foreground">{program.filename || program.title}</span>
        <span className="ml-auto font-display text-[10px] uppercase tracking-wider text-muted-foreground">
          Public snippet only
        </span>
      </div>
      <div className="hq-scroll max-h-[520px] overflow-auto bg-[hsl(220_20%_8%)] p-4">
        <pre className="font-mono text-[13px] leading-5 text-slate-200">
          <code>{program.public_snippet}</code>
        </pre>
      </div>
    </div>
  );
}

function ProgramCard({ program, tagMap }: { program: Program; tagMap: Map<string, Tag> }) {
  return (
    <div>
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-xl font-bold text-foreground">{program.title}</h3>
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
        {program.description && <p className="mt-1 text-sm text-muted-foreground">{program.description}</p>}
      </div>
      {program.public_snippet ? (
        <CodeSnippet program={program} />
      ) : (
        <div className="rounded-2xl border border-border/50 bg-card p-6 text-sm italic text-muted-foreground">
          Full source is private to the team.
        </div>
      )}
    </div>
  );
}

export function CodingPage() {
  const { data } = useContent();
  const featured = data.programs.filter((p) => p.is_featured);
  const others = data.programs.filter((p) => !p.is_featured);
  const tagMap = new Map(data.tags.map((tag) => [tag.id, tag]));
  usePageMeta(
    "Our Code · Peak Circuit Breakers FTC #32174",
    "Autonomous AprilTag tracking, field-centric mecanum control, and a robust hardware abstraction layer — all in Java on the REV Control Hub.",
  );

  return (
    <>
      <PageHero
        eyebrow="Software"
        title={
          <>
            OUR <span className="text-gradient">CODE</span>
          </>
        }
        subtitle="Autonomous AprilTag tracking, field-centric mecanum control, and a robust hardware abstraction layer — all in Java on the REV Control Hub."
      >
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-secondary/50 px-3 py-1 text-xs text-muted-foreground">
          <Lock size={12} className="text-primary" aria-hidden="true" />
          Full source lives in our team HQ. Only public snippets appear here.
        </div>
      </PageHero>

      {featured.length > 0 && (
        <section className="border-t border-border/50 py-16">
          <div className="container max-w-5xl">
            <div className="mb-8 flex items-center gap-2">
              <Star className="text-primary" size={18} aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold">Featured Programs</h2>
            </div>
            <div className="space-y-10">
              {featured.map((program) => (
                <ProgramCard key={program.id} program={program} tagMap={tagMap} />
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="border-t border-border/50 bg-card/30 py-16">
          <div className="container max-w-5xl">
            <div className="mb-8 flex items-center gap-2">
              <Code2 className="text-muted-foreground" size={18} aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold">More From Our Library</h2>
            </div>
            <div className="space-y-8">
              {others.map((program) => (
                <ProgramCard key={program.id} program={program} tagMap={tagMap} />
              ))}
            </div>
          </div>
        </section>
      )}

      {featured.length === 0 && others.length === 0 && (
        <section className="border-t border-border/50 py-24 text-center text-muted-foreground">
          Programs will appear here once our team publishes them.
        </section>
      )}
    </>
  );
}
