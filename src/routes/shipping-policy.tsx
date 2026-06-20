import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/shipping-policy")({
  head: () => ({
    meta: [
      { title: "Shipping Policy — Sitare Wargi" },
      { name: "description", content: "Shipping policy for Sitare Wargi orders across India. Free shipping, delivery timelines, and tracking details." },
      { property: "og:title", content: "Shipping Policy — Sitare Wargi" },
      { property: "og:description", content: "Shipping policy for Sitare Wargi orders across India." },
    ],
  }),
  component: ShippingPolicy,
});

function ShippingPolicy() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Help</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Shipping Policy</h1>

        <div className="prose-like text-sm text-muted-foreground">
          <p>
            This page is maintained by Sitare Wargi to answer common questions about shipping and delivery.
          </p>

          <h2>Free Shipping</h2>
          <p>
            We offer free shipping on all orders across India. There is no minimum order value required to qualify for free shipping.
          </p>

          <h2>Order Processing</h2>
          <p>
            Orders are processed within 1–2 business days (excluding weekends and public holidays). Once dispatched, you will receive an email and SMS with your tracking details.
          </p>

          <h2>Delivery Timelines</h2>
          <ul>
            <li>Metro cities: 3–5 business days</li>
            <li>Tier 2 and Tier 3 cities: 5–7 business days</li>
            <li>Remote areas: 7–10 business days</li>
          </ul>
          <p>
            Delivery timelines are estimates and may vary during peak seasons, festivals, or due to courier delays.
          </p>

          <h2>Order Tracking</h2>
          <p>
            You can track your order using the tracking link sent to your registered email and phone number. If you do not receive tracking details within 2 business days of placing your order, please contact our customer support team.
          </p>

          <h2>Shipping Partners</h2>
          <p>
            We partner with trusted courier services to ensure safe and timely delivery. The courier partner may vary depending on your location and availability.
          </p>

          <h2>Contact Us</h2>
          <p>
            For any shipping-related questions, reach us at hello@mail.sitarewargi.com or WhatsApp +91 98765 43210.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
