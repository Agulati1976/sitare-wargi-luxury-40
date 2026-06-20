import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/return-exchange")({
  head: () => ({
    meta: [
      { title: "Return & Exchange — Sitare Wargi" },
      { name: "description", content: "Return and exchange policy for Sitare Wargi. 7-day returns, easy exchanges, and refund details." },
      { property: "og:title", content: "Return & Exchange — Sitare Wargi" },
      { property: "og:description", content: "Return and exchange policy for Sitare Wargi." },
    ],
  }),
  component: ReturnExchange,
});

function ReturnExchange() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Help</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Return & Exchange</h1>

        <div className="prose-like text-sm text-muted-foreground">
          <p>
            This page is maintained by Sitare Wargi to answer common questions about returns, exchanges, and refunds.
          </p>

          <h2>7-Day Return Policy</h2>
          <p>
            We accept returns within 7 days of delivery, provided the item is unused, unwashed, and in its original condition with all tags attached. Items must be returned in their original packaging.
          </p>

          <h2>Eligibility</h2>
          <ul>
            <li>Items must be returned within 7 days of delivery.</li>
            <li>Items must be unused, unwashed, and undamaged.</li>
            <li>All original tags, labels, and packaging must be intact.</li>
            <li>Customised, altered, or sale items are not eligible for return or exchange.</li>
          </ul>

          <h2>How to Request a Return</h2>
          <p>
            To initiate a return or exchange, please contact our customer support team via WhatsApp or email with your order number and reason for return. We will guide you through the process and arrange a reverse pickup where possible.
          </p>

          <h2>Refunds</h2>
          <p>
            Once the returned item is received and inspected, refunds are processed within 5–7 business days to the original payment method. Shipping charges are non-refundable.
          </p>

          <h2>Exchanges</h2>
          <p>
            Exchanges are subject to availability. If the requested size or style is unavailable, we will offer a refund or store credit as per your preference.
          </p>

          <h2>Damaged or Defective Items</h2>
          <p>
            If you receive a damaged or defective item, please contact us within 48 hours of delivery with photos of the product and packaging. We will arrange a replacement or refund at no extra cost.
          </p>

          <h2>Contact Us</h2>
          <p>
            For return or exchange support, reach us at hello@mail.sitarewargi.com or WhatsApp +91 98765 43210.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
