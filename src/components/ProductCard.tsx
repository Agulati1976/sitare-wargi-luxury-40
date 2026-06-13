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
    <div className="group relative">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img src={img} alt={product.name} loading="lazy" className="product-card-img absolute inset-0 h-full w-full object-cover" />
          <img src={img2} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          {discount && (
            <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] font-semibold tracking-wider px-2.5 py-1 rounded-sm">
              {discount}% OFF
            </span>
          )}
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-primary-foreground"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              addItem({ productId: product.id, name: product.name, slug: product.slug, price: product.price, image: img });
            }}
            className="absolute bottom-0 left-0 right-0 bg-foreground text-background py-3 text-xs tracking-[0.15em] font-medium uppercase translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-center gap-2"
          >
            <ShoppingBag className="h-4 w-4" /> Add to bag
          </button>
        </div>
        <div className="pt-4 text-center">
          <h3 className="text-sm font-medium text-foreground line-clamp-1">{product.name}</h3>
          <div className="mt-1.5 flex items-center justify-center gap-2 text-sm">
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
