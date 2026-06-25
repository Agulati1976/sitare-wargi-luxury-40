import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/blogs")({
  head: () => ({
    meta: [
      { title: "Blogs — Sitare Wargi" },
      { name: "description", content: "Style stories, styling tips, and behind-the-scenes from Sitare Wargi." },
      { property: "og:title", content: "Blogs — Sitare Wargi" },
      { property: "og:description", content: "Style stories from Sitare Wargi." },
    ],
  }),
  component: Blogs,
});

function Blogs() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Journal</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Blogs</h1>
        <p className="text-sm text-muted-foreground">
          Our journal is coming soon. Expect styling guides, fabric stories, and a closer look at the artisans behind every Sitare Wargi piece.
        </p>
      </div>
    </SiteLayout>
  );
}
