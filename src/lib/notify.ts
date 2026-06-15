import { toast } from "sonner";
import { CheckCircle2, ShoppingBag, AlertCircle, Info, PackageCheck, Trash2 } from "lucide-react";
import { createElement } from "react";

const DURATION = { short: 2500, normal: 3500, long: 5000 };

export const notify = {
  success: (title: string, description?: string) =>
    toast.success(title, { description, duration: DURATION.normal, icon: createElement(CheckCircle2, { className: "h-4 w-4" }) }),

  error: (title: string, description?: string) =>
    toast.error(title, { description, duration: DURATION.long, icon: createElement(AlertCircle, { className: "h-4 w-4" }) }),

  info: (title: string, description?: string) =>
    toast(title, { description, duration: DURATION.normal, icon: createElement(Info, { className: "h-4 w-4" }) }),

  cart: (productName: string, size?: string | null) =>
    toast.success("Added to bag", {
      description: size ? `${productName} • Size ${size}` : productName,
      duration: DURATION.short,
      icon: createElement(ShoppingBag, { className: "h-4 w-4" }),
    }),

  cartRemoved: (productName: string) =>
    toast(`Removed from bag`, {
      description: productName,
      duration: DURATION.short,
      icon: createElement(Trash2, { className: "h-4 w-4" }),
    }),

  orderPlaced: (orderNumber: string) =>
    toast.success("Order placed successfully", {
      description: `Order #${orderNumber} — a confirmation email is on its way.`,
      duration: DURATION.long,
      icon: createElement(PackageCheck, { className: "h-4 w-4" }),
    }),

  saved: (what = "Changes") => toast.success(`${what} saved`, { duration: DURATION.short }),
  deleted: (what = "Item") => toast.success(`${what} deleted`, { duration: DURATION.short }),
  created: (what = "Item") => toast.success(`${what} created`, { duration: DURATION.short }),

  promise: <T,>(p: Promise<T>, msgs: { loading: string; success: string; error?: string }) =>
    toast.promise(p, {
      loading: msgs.loading,
      success: msgs.success,
      error: (e: any) => msgs.error ?? e?.message ?? "Something went wrong",
    }),
};
