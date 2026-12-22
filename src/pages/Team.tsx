import { User } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import { settingValue } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

export function TeamPage() {
  const { data } = useContent();
  const story = settingValue<{ paragraphs?: string[] }>(data, "team_story");
  const students = data.members.filter((member) => !member.is_mentor);
  const mentors = data.members.filter((member) => member.is_mentor);
  const paragraphs = story.paragraphs || [];
  usePageMeta(
    "Meet the Team · Peak Circuit Breakers FTC #32174",
    "Meet the students and mentor behind FTC Team #32174 Peak Circuit Breakers.",
  );

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title={
          <>
            About PEAK <span className="text-gradient">CIRCUIT BREAKERS</span>
          </>
        }
        subtitle="Meet the passionate individuals behind FTC Team #32174."
      />

      <section className="border-t border-border/50 py-24">
        <div className="container">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {students.map((member) => (
              <div
                key={member.id}
                className="group rounded-2xl border border-border/50 bg-card-gradient p-6 transition-all duration-300 hover:border-primary/50"
              >
                <div className="mb-6 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-secondary/50">
                  {member.photo_url ? (
                    <img src={assetUrl(member.photo_url)} alt={member.name} className="h-full w-full object-cover" />
                  ) : (
                    <User className="text-muted-foreground" size={64} aria-hidden="true" />
                  )}
                </div>
                <h2 className="mb-2 font-display text-xl font-bold text-foreground">{member.name}</h2>
                <p className="font-display text-sm uppercase tracking-wider text-primary">{member.role}</p>
                {member.bio && <p className="mt-3 text-sm text-muted-foreground">{member.bio}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {paragraphs.length > 0 && (
        <section className="border-t border-border/50 bg-card/30 py-24">
          <div className="container">
            <div className="mx-auto max-w-3xl">
              <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">Our Story</span>
              <h2 className="mb-8 font-display text-3xl font-bold text-foreground md:text-4xl">
                How We <span className="text-gradient">Started</span>
              </h2>
              <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {mentors.length > 0 && (
        <section className="border-t border-border/50 py-24">
          <div className="container">
            <div className="mb-16 text-center">
              <span className="mb-4 inline-block font-display text-sm uppercase tracking-widest text-primary">Guidance</span>
              <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                Our <span className="text-gradient">Mentors</span>
              </h2>
            </div>
            <div className="mx-auto grid max-w-md gap-4">
              {mentors.map((mentor) => (
                <div key={mentor.id} className="rounded-2xl border border-border/50 bg-card-gradient p-6 text-center">
                  <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-border/50 bg-secondary/50">
                    {mentor.photo_url ? (
                      <img src={assetUrl(mentor.photo_url)} alt={mentor.name} className="h-full w-full object-cover" />
                    ) : (
                      <User className="text-muted-foreground" size={40} aria-hidden="true" />
                    )}
                  </div>
                  <h2 className="mb-1 font-display text-lg font-bold text-foreground">{mentor.name}</h2>
                  <p className="text-sm text-muted-foreground">{mentor.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
