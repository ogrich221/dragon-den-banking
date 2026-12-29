import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";

import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { seedContent } from "@/lib/demo-content";
import { useBank } from "@/lib/demo-store";

export const Route = createFileRoute("/articles/$slug")({
  head: ({ params }) => {
    const article = seedContent().articles.find((item) => item.slug === params.slug);
    const title = `${article?.title ?? "Article"} — D&D Institution demo`;
    const description = `Demo — not a real bank. ${article?.summary ?? "Money tips from a banking concept."}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const hydrated = useHydrated();
  const article = useBank().content.articles.find((item) => item.slug === slug);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      {article ? (
        <article>
          <div className={`tone-${article.tone} grid h-48 place-items-center rounded-2xl`}>
            <Icon name={article.icon} className="size-16" />
          </div>
          <p className="mt-6 text-sm text-muted-foreground">{article.date} · {article.category}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{article.title}</h1>
          {article.body.split("\n\n").map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed">{paragraph}</p>
          ))}
        </article>
      ) : (
        <h1 className="text-2xl font-bold">{hydrated ? "That article was not found." : "Opening the article…"}</h1>
      )}
      <Button asChild variant="outline" className="mt-8">
        <Link to="/" hash="news">Back to news</Link>
      </Button>
    </main>
  );
}
