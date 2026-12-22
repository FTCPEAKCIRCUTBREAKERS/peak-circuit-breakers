import { useEffect, useState } from "react";
import { Calendar, ExternalLink, FileText, MapPin } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import { settingValue, type EventItem } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function Countdown({ target, label }: { target: string; label?: string }) {
  const now = useNow(1000);
  const diff = new Date(target).getTime() - now;
  if (Number.isNaN(diff) || diff <= 0) return null;
  const days = Math.floor(diff / 864e5);
  const hours = Math.floor((diff % 864e5) / 36e5);
  const minutes = Math.floor((diff % 36e5) / 6e4);
  const seconds = Math.floor((diff % 6e4) / 1000);
  const cell = (value: number, name: string) => (
    <div className="text-center">
      <div className="font-display text-4xl font-bold tabular-nums text-foreground md:text-6xl">
        {String(value).padStart(2, "0")}
      </div>
      <div className="mt-1 text-[10px] uppercase tracking-[0.25em] text-muted-foreground md:text-xs">{name}</div>
    </div>
  );
  return (
    <div className="glow inline-block rounded-3xl border border-primary/30 bg-card/40 p-6 backdrop-blur-xl md:p-8">
      {label && (
        <div className="mb-4 text-center font-display text-xs uppercase tracking-[0.3em] text-primary">{label}</div>
      )}
      <div className="flex items-center gap-4 md:gap-8">
        {cell(days, "Days")}
        <span className="font-display text-3xl text-primary/40 md:text-5xl">:</span>
        {cell(hours, "Hours")}
        <span className="font-display text-3xl text-primary/40 md:text-5xl">:</span>
        {cell(minutes, "Min")}
        <span className="font-display text-3xl text-primary/40 md:text-5xl">:</span>
        {cell(seconds, "Sec")}
      </div>
    </div>
  );
}

function EventRow({ event, upcoming, now, anchorMs }: { event: EventItem; upcoming?: boolean; now: number; anchorMs: number }) {
  const date = new Date(event.event_date);
  const days = Math.ceil((date.getTime() - anchorMs) / 864e5);
  return (
    <li
      className={`rounded-2xl border bg-card-gradient p-5 ${
        upcoming ? "border-primary/30" : "border-border/50 opacity-80"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold">{event.title}</h3>
          <div className="mt-0.5 text-xs uppercase tracking-wider text-primary">{event.event_type || "other"}</div>
          <div className="mt-2 text-sm text-muted-foreground">
            <time dateTime={event.event_date}>{date.toLocaleString()}</time>
          </div>
          {event.location && (
            <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin size={13} aria-hidden="true" /> {event.location}
            </div>
          )}
          {event.description && <p className="mt-2 max-w-2xl text-sm">{event.description}</p>}
        </div>
        {upcoming && days >= 0 && (
          <span className="font-display text-sm text-primary">{days === 0 ? "TODAY" : `in ${days}d`}</span>
        )}
      </div>
    </li>
  );
}

export function SchedulePage() {
  const { data } = useContent();
  const now = useNow();
  const schedule = settingValue<any>(data, "current_schedule");
  const nextEvent = settingValue<any>(data, "next_event");
  const events = data.events || [];
  const upcoming = events
    .filter((event) => new Date(event.event_date).getTime() >= now - 12 * 36e5)
    .sort((a, b) => +new Date(a.event_date) - +new Date(b.event_date));
  const past = events
    .filter((event) => new Date(event.event_date).getTime() < now - 12 * 36e5)
    .sort((a, b) => +new Date(b.event_date) - +new Date(a.event_date));
  usePageMeta(
    "Match Schedule — Peak Circuit Breakers #32174",
    "Upcoming matches, scrimmages, and events for FTC Team 32174 Peak Circuit Breakers.",
  );

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Calendar size={14} aria-hidden="true" /> Schedule
          </>
        }
        title={
          <>
            NEXT <span className="text-gradient">MATCH</span>
          </>
        }
      >
        {nextEvent?.date && (
          <div className="mt-6">
            <Countdown target={nextEvent.date} label={nextEvent.label || "Countdown"} />
          </div>
        )}
      </PageHero>

      <section className="border-t border-border/50 py-20">
        <div className="container max-w-5xl">
          <h2 className="mb-8 font-display text-3xl font-bold">Current Schedule</h2>
          {!schedule?.type || !schedule?.url ? (
            <div className="rounded-3xl border border-border/50 bg-card p-10 text-center text-muted-foreground">
              A schedule hasn't been posted yet. Check back before the next event.
            </div>
          ) : schedule.type === "image" ? (
            <div className="overflow-hidden rounded-3xl border border-border/50 bg-card">
              <img src={assetUrl(schedule.url)} alt={schedule.label || "Match schedule"} className="h-auto w-full" />
              <a
                href={assetUrl(schedule.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-6 py-4 text-sm text-primary hover:underline"
              >
                Open full size ↗
              </a>
            </div>
          ) : schedule.type === "pdf" ? (
            <div className="overflow-hidden rounded-3xl border border-border/50 bg-card">
              <embed src={assetUrl(schedule.url)} type="application/pdf" className="h-[800px] w-full" />
              <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText size={14} aria-hidden="true" /> {schedule.label || "Schedule.pdf"}
                </span>
                <a
                  href={assetUrl(schedule.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  Download ↗
                </a>
              </div>
            </div>
          ) : (
            <a
              href={schedule.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group glow block rounded-3xl border border-primary/40 bg-card-gradient p-10 transition-all hover:border-primary"
            >
              <div className="mb-4 flex items-center gap-4">
                <ExternalLink className="text-primary" size={24} aria-hidden="true" />
                <div className="font-display text-xs uppercase tracking-widest text-primary">Live Schedule</div>
              </div>
              <div className="font-display text-2xl font-bold text-foreground transition group-hover:text-primary md:text-3xl">
                {schedule.label || "Open live match schedule"} →
              </div>
              <div className="mt-2 break-all text-sm text-muted-foreground">{schedule.url}</div>
            </a>
          )}
        </div>
      </section>

      <section className="border-t border-border/50 py-20">
        <div className="container max-w-5xl">
          <h2 className="mb-8 font-display text-3xl font-bold">Upcoming Events</h2>
          {upcoming.length === 0 ? (
            <p className="text-muted-foreground">No upcoming events posted yet.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((event) => (
                <EventRow key={event.id} event={event} upcoming now={now} anchorMs={now} />
              ))}
            </ul>
          )}
          {past.length > 0 && (
            <>
              <h2 className="mb-8 mt-16 font-display text-3xl font-bold">Past Events</h2>
              <ul className="space-y-3">
                {past.slice(0, 40).map((event) => (
                  <EventRow key={event.id} event={event} now={now} anchorMs={now} />
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
