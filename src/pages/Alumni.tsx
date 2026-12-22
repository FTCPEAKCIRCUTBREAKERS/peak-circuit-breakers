import { ExternalLink } from "lucide-react";
import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

export function AlumniPage() {
  const { data } = useContent();
  const alumni = data.alumni || [];
  usePageMeta("Alumni | Peak Circuit Breakers FTC 32174", "Past members of FTC Team 32174 and what they're doing now.");

  return (
    <div className="container pb-20 pt-12">
      <h1 className="mb-3 font-display text-5xl font-bold">
        <span className="text-gradient">Alumni</span> Wall
      </h1>
      <p className="mb-10 text-muted-foreground">Where our teammates went next.</p>
      {alumni.length === 0 && <p className="text-muted-foreground">Alumni added soon.</p>}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {alumni.map((person) => (
          <div key={person.id} className="flex gap-4 rounded-lg border border-border/50 bg-card-gradient p-5 shadow-sm">
            {person.photo_url ? (
              <img
                src={assetUrl(person.photo_url)}
                className="h-20 w-20 rounded-full object-cover"
                alt={person.name}
                loading="lazy"
              />
            ) : (
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-primary/20 font-display text-2xl text-primary">
                {person.name?.[0]}
              </div>
            )}
            <div className="flex-1">
              <h2 className="font-display font-bold">{person.name}</h2>
              {person.grad_year && <div className="text-xs uppercase text-primary">Class of {person.grad_year}</div>}
              {person.current_position && (
                <div className="mt-1 text-sm text-muted-foreground">{person.current_position}</div>
              )}
              {person.blurb && <p className="mt-2 text-sm">{person.blurb}</p>}
              {person.linkedin_url && (
                <a
                  href={person.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-primary"
                >
                  <ExternalLink size={11} aria-hidden="true" /> LinkedIn
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
