import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/size-guide")({
  head: () => ({
    meta: [
      { title: "Size Guide — Sitare Wargi" },
      { name: "description", content: "Size guide for Sitare Wargi suits, co-ord sets, sarees, kurtis, and dresses. Find your perfect fit." },
      { property: "og:title", content: "Size Guide — Sitare Wargi" },
      { property: "og:description", content: "Size guide for Sitare Wargi ethnic wear." },
    ],
  }),
  component: SizeGuide,
});

function SizeGuide() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-2">Help</p>
        <h1 className="font-heading text-3xl sm:text-4xl mb-8">Size Guide</h1>

        <div className="prose-like text-sm text-muted-foreground">
          <p>
            This page is maintained by Sitare Wargi to help you choose the right size for our ethnic wear. Measurements are in inches and may vary slightly by style.
          </p>

          <h2>How to Measure</h2>
          <p>
            Use a soft measuring tape and keep it snug but not tight. For best results, measure over lightweight clothing and stand naturally.
          </p>
          <ul>
            <li><strong>Bust:</strong> Measure around the fullest part of your bust.</li>
            <li><strong>Waist:</strong> Measure around the narrowest part of your waist.</li>
            <li><strong>Hip:</strong> Measure around the fullest part of your hips.</li>
            <li><strong>Length:</strong> Measure from the highest shoulder point to the desired hem length.</li>
          </ul>

          <h2>Women&apos;s Size Chart</h2>
          <div className="overflow-x-auto my-4">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 font-medium text-foreground">Size</th>
                  <th className="py-2 pr-4 font-medium text-foreground">Bust</th>
                  <th className="py-2 pr-4 font-medium text-foreground">Waist</th>
                  <th className="py-2 pr-4 font-medium text-foreground">Hip</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border"><td className="py-2 pr-4">XS</td><td className="py-2 pr-4">32</td><td className="py-2 pr-4">26</td><td className="py-2 pr-4">34</td></tr>
                <tr className="border-b border-border"><td className="py-2 pr-4">S</td><td className="py-2 pr-4">34</td><td className="py-2 pr-4">28</td><td className="py-2 pr-4">36</td></tr>
                <tr className="border-b border-border"><td className="py-2 pr-4">M</td><td className="py-2 pr-4">36</td><td className="py-2 pr-4">30</td><td className="py-2 pr-4">38</td></tr>
                <tr className="border-b border-border"><td className="py-2 pr-4">L</td><td className="py-2 pr-4">38</td><td className="py-2 pr-4">32</td><td className="py-2 pr-4">40</td></tr>
                <tr className="border-b border-border"><td className="py-2 pr-4">XL</td><td className="py-2 pr-4">40</td><td className="py-2 pr-4">34</td><td className="py-2 pr-4">42</td></tr>
                <tr className="border-b border-border"><td className="py-2 pr-4">XXL</td><td className="py-2 pr-4">42</td><td className="py-2 pr-4">36</td><td className="py-2 pr-4">44</td></tr>
              </tbody>
            </table>
          </div>

          <h2>Style-Specific Notes</h2>
          <ul>
            <li><strong>Suits & Kurtis:</strong> Designed for a comfortable regular fit. If you are between sizes, consider sizing up for a relaxed silhouette.</li>
            <li><strong>Co-ord Sets:</strong> Refer to the waist measurement for the bottom and bust for the top.</li>
            <li><strong>Dresses:</strong> Check the product description for exact length and fit.</li>
            <li><strong>Sarees:</strong> Most sarees come with an unstitched blouse piece. blouse size can be tailored to your measurements.</li>
          </ul>

          <h2>Need Help?</h2>
          <p>
            For sizing assistance, reach us at hello@mail.sitarewargi.com or WhatsApp +91 98765 43210.
          </p>
        </div>
      </div>
    </SiteLayout>
  );
}
