import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Sitare Wargi" },
      { name: "description", content: "Privacy policy for Sitare Wargi. Learn how we collect, use, and protect your personal information." },
      { property: "og:title", content: "Privacy Policy — Sitare Wargi" },
      { property: "og:description", content: "Privacy policy for Sitare Wargi." },
    ],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Help</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Privacy Policy</h1>

        <div className="prose-like text-sm text-muted-foreground">
          <p>
            This page is maintained by Sitare Wargi to explain how we handle personal information. It is not legal advice and may be updated from time to time.
          </p>

          <h2>Information We Collect</h2>
          <p>
            When you browse, place an order, or contact us, we may collect information such as your name, email address, phone number, shipping address, billing address, payment information, and order history.
          </p>

          <h2>How We Use Your Information</h2>
          <ul>
            <li>To process and deliver your orders.</li>
            <li>To communicate with you about your order, shipping, or support requests.</li>
            <li>To improve our website, products, and customer experience.</li>
            <li>To send you marketing updates, if you have opted in.</li>
          </ul>

          <h2>Sharing Your Information</h2>
          <p>
            We share your information only with trusted service providers needed to operate our business, such as payment gateways, shipping partners, and email providers. We do not sell your personal information.
          </p>

          <h2>Cookies and Analytics</h2>
          <p>
            We may use cookies and similar technologies to understand how visitors use our website and to improve performance. You can manage cookie preferences through your browser settings.
          </p>

          <h2>Data Security</h2>
          <p>
            We use industry-standard measures to protect your information. However, no method of transmission over the internet is completely secure, and we cannot guarantee absolute security.
          </p>

          <h2>Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal information by contacting us. We will respond to reasonable requests in accordance with applicable laws.
          </p>

          <h2>Contact Us</h2>
          <p>
            For privacy-related questions, reach us at hello@mail.sitarewargi.com or WhatsApp +91 98765 43210.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
