import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/about-us")({
  head: () => ({
    meta: [
      { title: "About Us — Sitare Wargi" },
      { name: "description", content: "Discover the story behind Sitare Wargi — celebrating timeless craftsmanship and modern Indian womenswear." },
      { property: "og:title", content: "About Us — Sitare Wargi" },
      { property: "og:description", content: "Discover the story behind Sitare Wargi." },
    ],
  }),
  component: AboutUs,
});

function AboutUs() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Our Story</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">About Us</h1>
        <div className="prose-like text-sm text-muted-foreground space-y-4">
          <p>
            Sitare Wargi is a celebration of contemporary Indian womenswear — where heritage craft meets modern silhouettes. Every piece is thoughtfully designed in India and made to bring joy, comfort, and confidence to the women who wear them.
          </p>
          <p>
            From breezy co-ord sets to graceful dresses and easy everyday essentials, our collections honour the artisans who bring them to life. We believe in slow, considered fashion — pieces you'll love today and reach for again tomorrow.
          </p>
          <p>
            Thank you for being part of our journey.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
