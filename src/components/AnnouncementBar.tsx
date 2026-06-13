const messages = [
  "Free Shipping on orders above ₹1499",
  "New Festive Collection — Now Live",
  "Flat 10% off your first order — Code: SITARE10",
  "Cash on Delivery available across India",
];

export function AnnouncementBar() {
  return (
    <div className="bg-primary text-primary-foreground text-xs tracking-[0.15em] uppercase py-2.5 overflow-hidden">
      <div className="marquee whitespace-nowrap">
        {[...messages, ...messages].map((m, i) => (
          <span key={i} className="px-8 inline-flex items-center gap-2">
            <span className="text-gold">✦</span>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
