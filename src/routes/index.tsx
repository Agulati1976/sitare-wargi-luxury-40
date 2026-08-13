import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, Truck, ShieldCheck, RefreshCw } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import heroDesktop from "@/assets/hero-desktop.webp.asset.json";
import heroMobile from "@/assets/hero-mobile.webp.asset.json";
import hero2Desktop from "@/assets/hero2-desktop.webp.asset.json";
import hero2Mobile from "@/assets/hero2-mobile.webp.asset.json";
import partyQueenBanner from "@/assets/party-queen-banner.webp.asset.json";
import dressCollection from "@/assets/dress-collection.webp.asset.json";
import shirtCollection from "@/assets/shirt-collection.webp.asset.json";
import suitsCollection from "@/assets/suits-collection.webp.asset.json";
import coordsetsCollection from "@/assets/coordsets-collection.webp.asset.json";
import kurtisCollection from "@/assets/kurtis-collection.webp.asset.json";
import denimsCollection from "@/assets/denims-collection.webp.asset.json";
import productStrawberry from "@/assets/product-strawberry.webp.asset.json";
import productNavy from "@/assets/product-navy-floral.webp.asset.json";
import productPink from "@/assets/product-pink-leaf.webp.asset.json";
import productBlue from "@/assets/product-blue-embroidered.webp.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sitare Wargi — Premium Indian Ethnic Wear for Women" },
      {
        name: "description",
        content:
          "Shop premium suits, co-ord sets, sarees, kurtis & dresses. Luxury Indian fashion crafted for the modern woman who shines like a star.",
      },
      { property: "og:title", content: "Sitare Wargi — Premium Indian Ethnic Wear" },
      { property: "og:description", content: "Luxury Indian fashion crafted for the modern woman." },
    ],
    links: [
      { rel: "preload", as: "image", href: heroDesktop.url, fetchPriority: "high", media: "(min-width: 768px)" } as any,
      { rel: "preload", as: "image", href: heroMobile.url, fetchPriority: "high", media: "(max-width: 767px)" } as any,
    ],
  }),
  component: Home,
});




const CATEGORIES = [
  { slug: "nightsuits", name: "Night Suits", image: suitsCollection.url },
  { slug: "co-ord-sets", name: "Co-ord Sets", image: coordsetsCollection.url },
  { slug: "tops", name: "Tops", image: shirtCollection.url },
  { slug: "dresses", name: "Dresses", image: dressCollection.url },
  { slug: "accessories", name: "Accessories", image: kurtisCollection.url },
  { slug: "bottoms", name: "Bottom", image: denimsCollection.url },
];

function useDbProducts() {
  return useQuery({
    queryKey: ["products", "home"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, slug, price, compare_at_price, images, is_new_arrival, is_bestseller, is_featured")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });
}

const HERO_SLIDES = [
  {
    desktop: heroDesktop.url,
    mobile: heroMobile.url,
    alt: "Floral Grace Co-ord Set — Sitare Wargi",
    to: "/shop" as const,
  },
  {
    desktop: hero2Desktop.url,
    mobile: hero2Mobile.url,
    alt: "Shirts That Speak Style — Sitare Wargi",
    to: "/shop" as const,
  },
];

function HeroCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="relative overflow-hidden">
      <div className="relative">
        {HERO_SLIDES.map((s, idx) => (
          <Link
            key={idx}
            to={s.to}
            aria-label={s.alt}
            aria-hidden={idx !== i}
            className={`block transition-opacity duration-700 ${idx === i ? "opacity-100 relative" : "opacity-0 absolute inset-0 pointer-events-none"}`}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet={s.mobile} />
              <img
                src={s.desktop}
                alt={s.alt}
                width={1920}
                height={1080}
                className="w-full h-auto block"
                fetchPriority={idx === 0 ? "high" : "low"}
                loading={idx === 0 ? "eager" : "lazy"}
              />
            </picture>
          </Link>
        ))}
      </div>
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {HERO_SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-2 bg-white/70 hover:bg-white"}`}
          />
        ))}
      </div>
    </section>
  );
}

function Home() {
  const { data: dbProducts, isPending, isError, refetch } = useDbProducts();
  const products = (dbProducts ?? []) as ProductCardData[];

  return (
    <SiteLayout>
      {/* HERO — carousel (responsive desktop/mobile) */}
      <HeroCarousel />

      {/* TRUST STRIP */}
      <section className="border-y border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 px-4 sm:px-6 lg:px-8">
          {[
            { icon: Truck, label: "Free Shipping", sub: "Across India" },
            { icon: ShieldCheck, label: "Secure Payment", sub: "100% protected checkout" },
            { icon: RefreshCw, label: "Easy Returns", sub: "7-day return policy" },
            { icon: Sparkles, label: "Handcrafted", sub: "Made with love in India" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3 py-6 px-2 border-r last:border-r-0 border-border">
              <Icon className="h-6 w-6 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY COLLECTION — editorial tile grid */}
      <section className="py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-5 sm:mb-6">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Shop by Collection</p>
          <h2 className="font-heading text-3xl sm:text-4xl">Explore Our World</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/shop/$slug"
              params={{ slug: c.slug }}
              className="group relative block aspect-[3/4] overflow-hidden bg-muted"
            >
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                <div className="inline-block bg-black/35 backdrop-blur-sm px-3 py-1.5">
                  <p className="text-background text-xs sm:text-sm tracking-[0.3em] uppercase font-medium">{c.name}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="pt-2 pb-6 sm:pb-8 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-4 sm:mb-5">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Just In</p>
              <h2 className="font-heading text-3xl sm:text-4xl">New Arrivals</h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium luxury-link"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="px-1 sm:px-2 lg:px-3">
          {isPending ? (
            <ProductGridSkeleton />
          ) : isError ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Couldn't load products.{" "}
              <button onClick={() => refetch()} className="underline">Retry</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {products.slice(0, 5).map((p, i) => (
              <div key={p.id} className={i === 4 ? "hidden lg:block" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
            </div>
          )}
        </div>
      </section>

      {/* PARTY QUEEN BANNER */}
      <section className="mt-6 sm:mt-8">
        <Link to="/shop" className="block">
          <img
            src={partyQueenBanner.url}
            alt="To be a Party Queen — Perfect Party Wear Looks"
            loading="lazy"
            className="w-full h-auto object-cover"
          />
        </Link>
        <div className="mt-3 px-1 sm:px-2 lg:px-3">
          {isPending ? (
            <ProductGridSkeleton />
          ) : isError ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Couldn't load products.{" "}
              <button onClick={() => refetch()} className="underline">Retry</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {products.slice(0, 5).map((p, i) => (
              <div key={`pq-${p.id}`} className={i === 4 ? "hidden lg:block" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
            </div>
          )}
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="pt-8 sm:pt-10 pb-6 sm:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-5 sm:mb-6">
            <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Loved by Many</p>
            <h2 className="font-heading text-3xl sm:text-4xl">Bestsellers</h2>
          </div>
        </div>
        <div className="px-1 sm:px-2 lg:px-3">
          {isPending ? (
            <ProductGridSkeleton />
          ) : isError ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Couldn't load products.{" "}
              <button onClick={() => refetch()} className="underline">Retry</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {products.slice(0, 5).map((p, i) => (
              <div key={`b-${p.id}`} className={i === 4 ? "hidden lg:block" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-10 sm:py-12 bg-blush">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-8">
            <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Our Sitaras Say</p>
            <h2 className="font-heading text-3xl sm:text-4xl">Words of Love</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                name: "Priya S.",
                text: "The fabric quality is unmatched. My co-ord set turned heads at the family function!",
                role: "Verified Buyer",
              },
              {
                name: "Aanchal M.",
                text: "Sitare Wargi has become my go-to for festive wear. Elegant, premium, and so flattering.",
                role: "Repeat Customer",
              },
              {
                name: "Ritika K.",
                text: "Loved the packaging and the embroidery detail. Worth every rupee.",
                role: "Verified Buyer",
              },
            ].map((t) => (
              <div key={t.name} className="bg-background p-6 shadow-card">
                <div className="text-gold text-lg mb-3">★★★★★</div>
                <p className="text-foreground/80 leading-relaxed text-sm italic">"{t.text}"</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="font-medium text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">@sitarewargi</p>
          <h2 className="font-heading text-3xl sm:text-4xl">Follow Our Journey</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {[productStrawberry, productNavy, productPink, productBlue, productStrawberry, productNavy].map((img, i) => (
            <a
              key={i}
              href="https://instagram.com"
              className="aspect-square overflow-hidden bg-muted block group relative"
            >
              <img
                src={img.url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors" />
            </a>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-12 sm:py-14 bg-primary text-primary-foreground">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-gold mb-3">Join the Sitare family</p>
          <h2 className="font-heading text-3xl sm:text-4xl">Be the first to shine</h2>
          <p className="mt-3 text-primary-foreground/70 text-sm">
            Get early access to collections, exclusive offers, and styling stories — straight to your inbox.
          </p>
          <form className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              required
              placeholder="Your email address"
              className="flex-1 bg-white/10 border border-white/20 px-5 py-3 text-sm text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              className="bg-gold text-foreground px-8 py-3 text-xs tracking-[0.2em] uppercase font-medium hover:bg-white hover:text-primary transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}
