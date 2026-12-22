import { useEffect, useState } from "react";
import { Camera, X } from "lucide-react";
import { PageHero } from "../components/PageHero";
import { useContent } from "../context/ContentContext";
import type { GalleryItem } from "../data/content";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl } from "../lib/utils";

export function GalleryPage() {
  const { data } = useContent();
  const [selectedSeason, setSelectedSeason] = useState("all");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const seasons = data.seasons || [];
  const items = data.gallery.filter((item) => (selectedSeason === "all" ? true : item.season_id === selectedSeason));
  usePageMeta(
    "Media Gallery — Peak Circuit Breakers #32174",
    "Photos and videos from the build, competitions, and outreach of FTC Team 32174.",
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightbox]);

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Camera size={14} aria-hidden="true" /> Gallery
          </>
        }
        title={
          <>
            THE <span className="text-gradient">MOMENTS</span>
          </>
        }
        subtitle="Every all-nighter, every ship, every trophy."
      />

      <section className="sticky top-20 z-30 border-t border-border/50 bg-background/85 py-12 backdrop-blur-xl">
        <div className="container flex gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedSeason("all")}
            className={`whitespace-nowrap rounded-full px-4 py-2 font-display text-xs uppercase tracking-wider transition ${
              selectedSeason === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border/50 bg-card text-muted-foreground"
            }`}
          >
            All Seasons
          </button>
          {seasons.map((season) => (
            <button
              key={season.id}
              type="button"
              onClick={() => setSelectedSeason(season.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-display text-xs uppercase tracking-wider transition ${
                selectedSeason === season.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border/50 bg-card text-muted-foreground"
              }`}
            >
              {season.year} · {season.name}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          {items.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">No photos in the gallery yet.</div>
          ) : (
            <div className="columns-2 gap-4 space-y-4 md:columns-3 lg:columns-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  aria-label={`Open ${item.title || "photo"}`}
                  className="group block w-full break-inside-avoid overflow-hidden rounded-2xl border border-border/50 transition-all hover:border-primary/50"
                >
                  <img
                    src={assetUrl(item.thumb_url || item.url)}
                    alt={item.title || "Gallery image"}
                    loading="lazy"
                    className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title || "Gallery photo"}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[100] grid cursor-zoom-out place-items-center bg-background/95 p-6 backdrop-blur-xl"
        >
          <button
            type="button"
            className="absolute right-6 top-6 rounded-full border border-border bg-card p-3"
            aria-label="Close"
            onClick={(event) => {
              event.stopPropagation();
              setLightbox(null);
            }}
          >
            <X size={22} aria-hidden="true" />
          </button>
          <div onClick={(event) => event.stopPropagation()} className="w-full max-w-6xl cursor-default">
            <img
              src={assetUrl(lightbox.url)}
              alt={lightbox.title || ""}
              className="mx-auto max-h-[85vh] w-auto rounded-2xl"
            />
            {(lightbox.title || lightbox.caption) && (
              <div className="mt-4 text-center">
                {lightbox.title && <div className="font-display text-lg text-foreground">{lightbox.title}</div>}
                {lightbox.caption && <div className="mt-1 text-sm text-muted-foreground">{lightbox.caption}</div>}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
