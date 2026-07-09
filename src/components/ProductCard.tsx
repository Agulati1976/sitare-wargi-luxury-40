import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useCart, formatINR } from "@/lib/cart";
import { notify } from "@/lib/notify";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
};

export const PRODUCT_IMAGE_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='900' viewBox='0 0 600 900'%3E%3Crect width='600' height='900' fill='%23f7eef0'/%3E%3Cpath d='M180 340h240v220H180z' fill='none' stroke='%23c95f72' stroke-width='10'/%3E%3Ccircle cx='255' cy='420' r='34' fill='%23c95f72' opacity='.35'/%3E%3Cpath d='M210 520l70-80 58 62 34-38 58 56' fill='none' stroke='%23c95f72' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ctext x='300' y='620' text-anchor='middle' font-family='Arial, sans-serif' font-size='24' fill='%238b3f4d'%3ESitare Wargi%3C/text%3E%3C/svg%3E";

export function handleProductImageError(image: HTMLImageElement) {
  image.onerror = null;
  if (image.src !== PRODUCT_IMAGE_FALLBACK) image.src = PRODUCT_IMAGE_FALLBACK;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const img = product.images[0] ?? PRODUCT_IMAGE_FALLBACK;
  const img2 = product.images[1] ?? img;
  const discount = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  return (
    <div className="group relative flex flex-col h-full">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[2/3] overflow-hidden bg-muted">
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 50vw, 20vw"
            onError={(e) => { handleProductImageError(e.currentTarget); }}
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <img
            src={img2}
            alt=""
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 50vw, 20vw"
            onError={(e) => { handleProductImageError(e.currentTarget); }}
            className="absolute inset-0 h-full w-full object-cover object-top opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          />
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/85 backdrop-blur-md flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300 shadow-sm"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
          </button>
          {discount && (
            <span className="absolute bottom-0 right-0 bg-primary text-primary-foreground text-[10px] sm:text-xs font-semibold tracking-wider px-3 py-1.5">
              {discount}% OFF
            </span>
          )}
        </div>
      </Link>

      <div className="pt-3 pb-2 flex-1 flex flex-col">
        <Link to="/product/$slug" params={{ slug: product.slug }}>
          <h3 className="text-[11px] sm:text-sm text-foreground line-clamp-2 sm:line-clamp-1 tracking-wide leading-snug">{product.name}</h3>
        </Link>
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-xs sm:text-base font-semibold text-foreground">{formatINR(product.price)}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="text-muted-foreground line-through text-[10px] sm:text-xs">
              MRP {formatINR(product.compare_at_price)}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.preventDefault();
          addItem({ productId: product.id, name: product.name, slug: product.slug, price: product.price, image: img });
          notify.cart(product.name);
        }}
        className="mt-1 w-full border border-foreground/80 text-foreground py-2 sm:py-3 text-[9px] sm:text-xs tracking-[0.18em] sm:tracking-[0.22em] uppercase font-medium hover:bg-foreground hover:text-background transition-colors"
      >
        Add to Cart
      </button>
    </div>
  );
}
