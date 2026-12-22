import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

export function BuildLogPage() {
  const { data } = useContent();
  const logs = data.build_log || [];
  usePageMeta("Build Log | Peak Circuit Breakers", "Engineering notebook-style timeline of our robot build.");

  return (
    <div className="container pb-20 pt-12">
      <h1 className="mb-3 font-display text-5xl font-bold">
        Build <span className="text-gradient">Log</span>
      </h1>
      <p className="mb-10 text-muted-foreground">Every milestone, in order.</p>
      <div className="relative max-w-3xl space-y-8 border-l-2 border-primary/30 pl-6">
        {logs.length === 0 && <p className="text-muted-foreground">Nothing logged yet.</p>}
        {logs.map((item) => (
          <div key={item.id} className="relative">
            <div className="glow absolute -left-8 top-2 h-3 w-3 rounded-full bg-primary" aria-hidden="true" />
            <div className="rounded-lg border border-border/50 bg-card-gradient p-5 shadow-sm">
              {item.milestone_date && (
                <div className="font-display text-xs uppercase text-primary">{item.milestone_date}</div>
              )}
              <h2 className="mt-1 font-display text-xl font-bold">{item.title}</h2>
              {item.photo_url && (
                <img
                  src={assetUrl(item.photo_url)}
                  className="my-3 max-h-80 w-full rounded object-cover"
                  alt={item.title}
                  loading="lazy"
                />
              )}
              {item.body && (
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{item.body}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
