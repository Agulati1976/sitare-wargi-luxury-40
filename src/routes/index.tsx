import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles, Truck, ShieldCheck, RefreshCw } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import heroDesktop from "@/assets/hero-desktop.png.asset.json";
import heroMobile from "@/assets/hero-mobile.png.asset.json";
import featuredImg from "@/assets/featured-collection.jpg";
import productStrawberry from "@/assets/product-strawberry.jpg.asset.json";
import productNavy from "@/assets/product-navy-floral.jpg.asset.json";
import productPink from "@/assets/product-pink-leaf.jpg.asset.json";
import productBlue from "@/assets/product-blue-embroidered.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sitare Wargi — Premium Indian Ethnic Wear for Women" },
      { name: "description", content: "Shop premium suits, co-ord sets, sarees, kurtis & dresses. Luxury Indian fashion crafted for the modern woman who shines like a star." },
      { property: "og:title", content: "Sitare Wargi — Premium Indian Ethnic Wear" },
      { property: "og:description", content: "Luxury Indian fashion crafted for the modern woman." },
    ],
    links: [{ rel: "preload", as: "image", href: heroDesktop.url, fetchPriority: "high" } as any],
  }),
  component: Home,
});

const SAMPLE_PRODUCTS: ProductCardData[] = [
  { id: "s1", name: "Strawberry Embroidered Shirt & Pant Set", slug: "strawberry-shirt-set", price: 2499, compare_at_price: 3499, images: [productStrawberry.url] },
  { id: "s2", name: "Navy Floral Co-ord Set", slug: "navy-floral-coord", price: 2899, compare_at_price: 3999, images: [productNavy.url] },
  { id: "s3", name: "Pink Leaf Print Lounge Set", slug: "pink-leaf-set", price: 2299, compare_at_price: 3199, images: [productPink.url] },
  { id: "s4", name: "Powder Blue Embroidered Shirt", slug: "blue-embroidered-shirt", price: 1999, compare_at_price: 2799, images: [productBlue.url] },
];

const CATEGORIES = [
  { slug: "suits", name: "Suits", image: productPink.url },
  { slug: "co-ord-sets", name: "Co-ord Sets", image: productNavy.url },
  { slug: "sarees", name: "Sarees", image: featuredImg },
  { slug: "dresses", name: "Dresses", image: productStrawberry.url },
  { slug: "kurtis", name: "Kurtis", image: productPink.url },
  { slug: "dupattas", name: "Dupattas", image: productBlue.url },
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

function Home() {
  const { data: dbProducts } = useDbProducts();
  const products = (dbProducts && dbProducts.length > 0
    ? dbProducts.map((p) => ({ ...p, images: p.images?.length ? p.images : [productStrawberry.url] }))
    : SAMPLE_PRODUCTS) as ProductCardData[];

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative bg-blush overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 items-center gap-8 px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="fade-up order-2 lg:order-1 max-w-lg">
            <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-4 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" /> Festive Collection 2026
            </p>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl leading-[1.05] text-foreground">
              Where Every Woman <em className="text-primary not-italic">Shines</em> Like a Star
            </h1>
            <p className="mt-6 text-base text-muted-foreground leading-relaxed">
              Handcrafted Indian ethnic wear, from everyday elegance to festive grandeur. Discover the new Sitare Wargi edit.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="group inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-secondary-foreground transition-colors">
                Shop the Collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/shop/$slug" params={{ slug: "sarees" }} className="inline-flex items-center gap-2 border border-foreground/20 px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium hover:border-gold hover:text-gold transition-colors">
                Explore Sarees
              </Link>
            </div>
          </div>
          <div className="order-1 lg:order-2 relative">
            <img src={heroBanner} alt="Sitare Wargi festive collection" width={1920} height={1080} className="w-full h-[420px] lg:h-[600px] object-cover shadow-luxury" fetchPriority="high" />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 px-4 sm:px-6 lg:px-8">
          {[
            { icon: Truck, label: "Free Shipping", sub: "On orders above ₹1499" },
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

      {/* SHOP BY CATEGORY */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Shop by Category</p>
          <h2 className="font-heading text-4xl sm:text-5xl">Curated Collections</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to="/shop/$slug" params={{ slug: c.slug }} className="group block">
              <div className="aspect-square overflow-hidden bg-muted rounded-full">
                <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </div>
              <p className="mt-4 text-center text-sm font-medium tracking-wider uppercase group-hover:text-primary transition-colors">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="py-16 bg-blush">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Just In</p>
              <h2 className="font-heading text-4xl sm:text-5xl">New Arrivals</h2>
            </div>
            <Link to="/shop" className="hidden sm:inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium luxury-link">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTION BANNER */}
      <section className="relative my-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden grid lg:grid-cols-2">
          <img src={featuredImg} alt="Festive Edit" width={1600} height={900} loading="lazy" className="h-[400px] lg:h-[560px] w-full object-cover" />
          <div className="bg-foreground text-background flex items-center justify-center p-10 lg:p-20">
            <div className="max-w-md">
              <p className="text-xs tracking-[0.3em] uppercase text-gold mb-4">The Festive Edit</p>
              <h2 className="font-heading text-4xl lg:text-5xl leading-tight">Celebrate every moment in shimmer & grace.</h2>
              <p className="mt-5 text-sm text-background/70 leading-relaxed">From mehendi mornings to sangeet nights — our festive collection is woven to make memories.</p>
              <Link to="/shop" className="mt-8 inline-flex items-center gap-2 bg-gold text-foreground px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-primary hover:text-primary-foreground transition-colors">
                Shop Festive <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Loved by Many</p>
          <h2 className="font-heading text-4xl sm:text-5xl">Bestsellers</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.slice(0, 4).map((p) => <ProductCard key={`b-${p.id}`} product={p} />)}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-blush">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Our Sitaras Say</p>
            <h2 className="font-heading text-4xl sm:text-5xl">Words of Love</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Priya S.", text: "The fabric quality is unmatched. My co-ord set turned heads at the family function!", role: "Verified Buyer" },
              { name: "Aanchal M.", text: "Sitare Wargi has become my go-to for festive wear. Elegant, premium, and so flattering.", role: "Repeat Customer" },
              { name: "Ritika K.", text: "Loved the packaging and the embroidery detail. Worth every rupee.", role: "Verified Buyer" },
            ].map((t) => (
              <div key={t.name} className="bg-background p-8 shadow-card">
                <div className="text-gold text-lg mb-4">★★★★★</div>
                <p className="text-foreground/80 leading-relaxed text-sm italic">"{t.text}"</p>
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="font-medium text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">@sitarewargi</p>
          <h2 className="font-heading text-4xl sm:text-5xl">Follow Our Journey</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {[productStrawberry, productNavy, productPink, productBlue, productStrawberry, productNavy].map((img, i) => (
            <a key={i} href="https://instagram.com" className="aspect-square overflow-hidden bg-muted block group relative">
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors" />
            </a>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-20 bg-foreground text-background">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-gold mb-4">Join the Sitare family</p>
          <h2 className="font-heading text-4xl sm:text-5xl">Be the first to shine</h2>
          <p className="mt-4 text-background/70 text-sm">Get early access to collections, exclusive offers, and styling stories — straight to your inbox.</p>
          <form className="mt-8 flex flex-col sm:flex-row gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input type="email" required placeholder="Your email address" className="flex-1 bg-background/10 border border-background/20 px-5 py-4 text-sm placeholder:text-background/50 focus:outline-none focus:border-gold" />
            <button type="submit" className="bg-gold text-foreground px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium hover:bg-primary hover:text-primary-foreground transition-colors">Subscribe</button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}
