import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChevronLeft } from "lucide-react";
import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { assetUrl, formatDate } from "../lib/utils";

export function JournalPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useContent();
  const post = data.journal.find((item) => item.slug === slug);
  usePageMeta(
    post?.title ? `${post.title} | Journal` : "Journal Post",
    post?.excerpt || "Behind-the-scenes updates from FTC Team 32174.",
  );

  return (
    <div className="container max-w-3xl pb-20 pt-12">
      <Link to="/journal" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft size={14} aria-hidden="true" /> All posts
      </Link>
      {post ? (
        <article>
          {post.cover_url && (
            <img src={assetUrl(post.cover_url)} className="mb-6 h-64 w-full rounded-xl object-cover" alt="" />
          )}
          <div className="text-xs uppercase text-muted-foreground">
            {post.author || "Peak Circuit Breakers"}
            {post.published_at ? ` · ${formatDate(post.published_at)}` : ""}
          </div>
          <h1 className="mb-6 mt-1 font-display text-4xl font-bold">{post.title}</h1>
          <div className="article-md">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.body_md || post.excerpt || ""}</ReactMarkdown>
          </div>
        </article>
      ) : (
        <p className="text-muted-foreground">Post not found.</p>
      )}
    </div>
  );
}
