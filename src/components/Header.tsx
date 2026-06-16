import { Link } from "@tanstack/react-router";
import { Heart, Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import logoAsset from "@/assets/logo.webp.asset.json";
import suitsCollection from "@/assets/suits-collection.webp.asset.json";
import coordsetsCollection from "@/assets/coordsets-collection.webp.asset.json";
import shirtCollection from "@/assets/shirt-collection.webp.asset.json";
import dressCollection from "@/assets/dress-collection.webp.asset.json";
import kurtisCollection from "@/assets/kurtis-collection.webp.asset.json";
import denimsCollection from "@/assets/denims-collection.webp.asset.json";
import { useCart } from "@/lib/cart";

const mobileCollections = [
  { slug: "suits", name: "Suits", image: suitsCollection.url },
  { slug: "co-ord-sets", name: "Co-ords", image: coordsetsCollection.url },
  { slug: "shirts", name: "Shirts", image: shirtCollection.url },
  { slug: "dresses", name: "Dresses", image: dressCollection.url },
  { slug: "kurtis", name: "Kurtis", image: kurtisCollection.url },
  { slug: "denims", name: "Denims", image: denimsCollection.url },
];

const nav = [
  { label: "New Arrivals", to: "/shop", search: { sort: "new" } },
  { label: "Suits", to: "/shop/$slug", params: { slug: "suits" } },
  { label: "Co-ord Sets", to: "/shop/$slug", params: { slug: "co-ord-sets" } },
  { label: "Shirts", to: "/shop/$slug", params: { slug: "shirts" } },
  { label: "Dresses", to: "/shop/$slug", params: { slug: "dresses" } },
  { label: "Kurtis", to: "/shop/$slug", params: { slug: "kurtis" } },
  { label: "Dupattas", to: "/shop/$slug", params: { slug: "dupattas" } },
];

export function Header() {
  const { count, openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-border transition-colors duration-200 ${scrolled ? "bg-white" : "bg-background/95 backdrop-blur-md"}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button className="lg:hidden p-2 -ml-2" onClick={() => setOpen(true)} aria-label="Menu">
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden lg:flex items-center gap-6 flex-1">
              <button aria-label="Search" className="text-foreground hover:text-primary transition-colors">
                <Search className="h-5 w-5" />
              </button>
            </div>

            <Link to="/" className="flex-shrink-0">
              <img src={logoAsset.url} alt="Sitare Wargi" className="h-8 sm:h-10 w-auto" />
            </Link>

            <div className="flex items-center gap-4 sm:gap-5 flex-1 justify-end">
              <Link to="/auth" aria-label="Account" className="hidden sm:block hover:text-primary transition-colors">
                <User className="h-5 w-5" />
              </Link>
              <button aria-label="Wishlist" className="hover:text-primary transition-colors">
                <Heart className="h-5 w-5" />
              </button>
              <button onClick={openCart} aria-label="Cart" className="relative hover:text-primary transition-colors">
                <ShoppingBag className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-semibold rounded-full h-5 w-5 flex items-center justify-center">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          <nav className="hidden lg:flex items-center justify-center gap-10 pb-4 -mt-2">
            {nav.map((item) => (
              <Link
                key={item.label}
                to={item.to as string}
                params={"params" in item ? (item.params as Record<string, string>) : undefined}
                className="luxury-link text-[13px] font-medium tracking-[0.12em] uppercase text-foreground/80"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile sticky collections strip */}
        <div className="lg:hidden border-t border-border bg-background/95">
          <div className="flex gap-4 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {mobileCollections.map((c) => (
              <Link
                key={c.slug}
                to="/shop/$slug"
                params={{ slug: c.slug }}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 w-16"
              >
                <div className="h-16 w-16 rounded-full overflow-hidden bg-muted ring-1 ring-border">
                  <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover object-top" />
                </div>
                <span className="text-[10px] tracking-[0.1em] uppercase font-medium text-foreground/80 text-center leading-tight">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile drawer - rendered outside sticky header to avoid stacking context issues */}
      {open && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[80vw] bg-background p-6 shadow-2xl overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <img src={logoAsset.url} alt="Sitare Wargi" className="h-8" />
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-5">
              {nav.map((item) => (
                <Link
                  key={item.label}
                  to={item.to as string}
                  params={"params" in item ? (item.params as Record<string, string>) : undefined}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium tracking-wider uppercase"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="text-sm font-medium tracking-wider uppercase pt-4 border-t"
              >
                Account
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
