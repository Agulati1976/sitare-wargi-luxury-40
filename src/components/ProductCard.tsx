import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart, formatINR } from "@/lib/cart";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const img = product.images[0] ?? "/placeholder.svg";
  const img2 = product.images[1] ?? img;
  const discount = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  return (
    <div className="group relative rounded-xl bg-card shadow-card hover:shadow-card-hover transition-all duration-500 overflow-hidden">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[2/3] overflow-hidden bg-muted rounded-t-xl">
          <img src={img} alt={product.name} loading="lazy" className="product-card-img absolute inset-0 h-full w-full object-cover" />
          <img src={img2} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          {discount && (
            <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] max-sm:text-[8px] font-bold tracking-widest uppercase px-3 py-1.5 max-sm:px-2 max-sm:py-1 rounded-full">
              {discount}% Off
            </span>
          )}
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              addItem({ productId: product.id, name: product.name, slug: product.slug, price: product.price, image: img });
            }}
            className="hidden md:flex absolute bottom-3 left-3 right-3 bg-foreground/95 backdrop-blur-sm text-background py-2.5 text-[11px] tracking-[0.18em] font-medium uppercase rounded-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out items-center justify-center gap-2 hover:bg-primary pointer-events-none group-hover:pointer-events-auto"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
          </button>
        </div>
        <div className="p-4 text-center">
          <h3 className="text-sm font-medium text-foreground line-clamp-1 tracking-wide">{product.name}</h3>
          <div className="mt-2 flex items-center justify-center gap-2.5 text-sm">
            <span className="font-semibold text-foreground">{formatINR(product.price)}</span>
            {product.compare_at_price && (
              <span className="text-muted-foreground line-through text-xs">{formatINR(product.compare_at_price)}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
