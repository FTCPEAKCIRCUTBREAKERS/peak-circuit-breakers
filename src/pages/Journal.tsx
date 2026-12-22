import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl, formatDate } from "../lib/utils";

export function JournalPage() {
  const { data } = useContent();
  usePageMeta("Season Journal | Peak Circuit Breakers", "Behind-the-scenes updates from FTC Team 32174 through the season.");
  const posts = data.journal || [];

  return (
    <div className="container pb-20 pt-12">
      <h1 className="mb-3 font-display text-5xl font-bold">
        Season <span className="text-gradient">Journal</span>
      </h1>
      <p className="mb-10 text-muted-foreground">Weekly updates, build-day recaps, and behind-the-scenes.</p>
      {posts.length === 0 && <p className="text-muted-foreground">No posts published yet.</p>}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} to={`/journal/${post.slug}`} className="block">
            <article className="h-full overflow-hidden rounded-lg border border-border/50 bg-card-gradient text-card-foreground shadow-sm transition hover:border-primary/50">
              {post.cover_url && (
                <img
                  src={assetUrl(post.cover_url)}
                  className="h-40 w-full object-cover"
                  alt={post.title}
                  loading="lazy"
                />
              )}
              <div className="p-5">
                <div className="mb-1 text-xs uppercase text-muted-foreground">
                  {post.author || "Peak Circuit Breakers"}
                  {post.published_at ? ` · ${formatDate(post.published_at)}` : ""}
                </div>
                <h2 className="mb-2 font-display text-lg font-bold">{post.title}</h2>
                {post.excerpt && <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>}
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
