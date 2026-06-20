import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/terms-of-service")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Sitare Wargi" },
      { name: "description", content: "Terms of service for Sitare Wargi. Terms and conditions for using our website and placing orders." },
      { property: "og:title", content: "Terms of Service — Sitare Wargi" },
      { property: "og:description", content: "Terms of service for Sitare Wargi." },
    ],
  }),
  component: TermsOfService,
});

function TermsOfService() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Help</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Terms of Service</h1>

        <div className="prose-like text-sm text-muted-foreground">
          <p>
            This page is maintained by Sitare Wargi to outline the terms and conditions for using our website and services. It is not legal advice and may be updated from time to time.
          </p>

          <h2>Acceptance of Terms</h2>
          <p>
            By accessing or using the Sitare Wargi website, you agree to be bound by these terms and conditions. If you do not agree, please do not use our website or services.
          </p>

          <h2>Use of the Website</h2>
          <p>
            You agree to use our website for lawful purposes only. You may not use the website to distribute harmful content, interfere with its operation, or attempt to gain unauthorised access to any part of it.
          </p>

          <h2>Orders and Payments</h2>
          <p>
            All orders are subject to availability and confirmation. Prices are listed in Indian Rupees (INR) and include applicable taxes. We reserve the right to refuse or cancel any order for any reason, including pricing errors or suspected fraud.
          </p>

          <h2>Intellectual Property</h2>
          <p>
            All content on this website, including images, text, logos, and designs, is the property of Sitare Wargi or its licensors and is protected by copyright and other intellectual property laws. You may not copy, reproduce, or distribute any content without permission.
          </p>

          <h2>Product Descriptions</h2>
          <p>
            We make every effort to display product colours and details accurately. However, slight variations may occur due to screen settings or photography lighting. Product measurements are approximate.
          </p>

          <h2>Limitation of Liability</h2>
          <p>
            Sitare Wargi is not liable for any indirect, incidental, or consequential damages arising from the use of our website or products, to the extent permitted by applicable law.
          </p>

          <h2>Governing Law</h2>
          <p>
            These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Delhi, India.
          </p>

          <h2>Contact Us</h2>
          <p>
            For questions about these terms, reach us at hello@mail.sitarewargi.com or WhatsApp +91 98765 43210.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
