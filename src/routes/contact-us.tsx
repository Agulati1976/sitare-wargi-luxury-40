import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/contact-us")({
  head: () => ({
    meta: [
      { title: "Contact Us — Sitare Wargi" },
      { name: "description", content: "Get in touch with Sitare Wargi for support, orders, and collaborations." },
      { property: "og:title", content: "Contact Us — Sitare Wargi" },
      { property: "og:description", content: "Get in touch with Sitare Wargi." },
    ],
  }),
  component: ContactUs,
});

function ContactUs() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">We'd love to hear from you</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Contact Us</h1>
        <div className="prose-like text-sm text-muted-foreground space-y-4">
          <p>
            Have a question about an order, sizing, or a collaboration? Reach out — our team typically responds within one business day.
          </p>
          <h2 className="font-heading text-lg text-foreground mt-6">Email</h2>
          <p><a href="mailto:hello@mail.sitarewargi.com" className="underline">hello@mail.sitarewargi.com</a></p>
          <h2 className="font-heading text-lg text-foreground mt-6">WhatsApp</h2>
          <p><a href="https://wa.me/919876543210" className="underline">+91 98765 43210</a></p>
          <h2 className="font-heading text-lg text-foreground mt-6">Hours</h2>
          <p>Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
        </div>
      </div>
    </SiteLayout>
  );
}
