import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Mail, Phone } from "lucide-react";
import logoAsset from "@/assets/logo.webp.asset.json";

export function Footer() {
  return (
    <footer className="bg-blush mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <img src={logoAsset.url} alt="Sitare Wargi" className="h-12 mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Premium Indian ethnic wear, crafted for the modern woman who shines like a star.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="https://instagram.com" className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all" aria-label="Instagram">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all" aria-label="Facebook">
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-base mb-4">Shop</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link to="/shop" className="hover:text-primary transition-colors">All Collections</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "nightsuits" }} className="hover:text-primary transition-colors">Night Suits</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "co-ord-sets" }} className="hover:text-primary transition-colors">Co-ord Sets</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "tops" }} className="hover:text-primary transition-colors">Tops</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "dresses" }} className="hover:text-primary transition-colors">Dresses</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "accessories" }} className="hover:text-primary transition-colors">Accessories</Link></li>
              <li><Link to="/shop/$slug" params={{ slug: "bottoms" }} className="hover:text-primary transition-colors">Bottoms</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base mb-4">Help</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link to="/shipping-policy" className="hover:text-primary transition-colors">Shipping Policy</Link></li>
              <li><Link to="/return-exchange" className="hover:text-primary transition-colors">Return & Exchange</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/size-guide" className="hover:text-primary transition-colors">Size Guide</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base mb-4">Contact</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> hello@mail.sitarewargi.com</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +91 98765 43210</li>
              <li className="text-xs leading-relaxed pt-2">Mon — Sat, 10am — 7pm IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Sitare Wargi™. All rights reserved.</p>
          <p className="tracking-wider">CRAFTED WITH <span className="text-primary">♥</span> IN INDIA</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/919876543210"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-luxury hover:scale-110 transition-transform"
      aria-label="WhatsApp"
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
    </a>
  );
}
