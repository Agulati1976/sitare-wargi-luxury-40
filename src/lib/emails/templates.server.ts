// Server-only HTML templates for order emails.
// Imported only by server functions.

export type OrderEmailItem = {
  name: string;
  variant_label?: string | null;
  quantity: number;
  price: number;
  image_url?: string | null;
};

export type OrderEmailData = {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  items: OrderEmailItem[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  shipping_address: {
    full_name: string;
    phone: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  payment_method: string;
};

const BRAND = {
  name: "Sitare Wargi",
  primary: "#1a1a1a",
  accent: "#b08968",
  bg: "#ffffff",
  muted: "#6b7280",
  border: "#e5e7eb",
  softBg: "#faf7f2",
};

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function itemsRows(items: OrderEmailItem[]) {
  return items
    .map(
      (i) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid ${BRAND.border};vertical-align:top;width:64px;">
          ${i.image_url ? `<img src="${i.image_url}" alt="" width="56" height="72" style="display:block;border-radius:4px;object-fit:cover;" />` : ""}
        </td>
        <td style="padding:14px 12px;border-bottom:1px solid ${BRAND.border};vertical-align:top;font-family:Arial,sans-serif;color:${BRAND.primary};font-size:14px;">
          <div style="font-weight:600;">${escape(i.name)}</div>
          ${i.variant_label ? `<div style="color:${BRAND.muted};font-size:12px;margin-top:2px;">${escape(i.variant_label)}</div>` : ""}
          <div style="color:${BRAND.muted};font-size:12px;margin-top:2px;">Qty ${i.quantity}</div>
        </td>
        <td style="padding:14px 0;border-bottom:1px solid ${BRAND.border};vertical-align:top;text-align:right;font-family:Arial,sans-serif;color:${BRAND.primary};font-size:14px;font-weight:600;white-space:nowrap;">
          ${inr(i.price * i.quantity)}
        </td>
      </tr>`,
    )
    .join("");
}

function escape(s: string) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string),
  );
}

function shell(title: string, preheader: string, inner: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escape(title)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.softBg};font-family:Arial,Helvetica,sans-serif;color:${BRAND.primary};">
<div style="display:none;font-size:1px;color:${BRAND.softBg};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.softBg};padding:32px 12px;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${BRAND.bg};border:1px solid ${BRAND.border};border-radius:8px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;background:${BRAND.primary};color:#fff;text-align:center;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:3px;text-transform:uppercase;">${BRAND.name}</div>
        </td>
      </tr>
      ${inner}
      <tr>
        <td style="padding:20px 28px;background:#fafafa;border-top:1px solid ${BRAND.border};text-align:center;color:${BRAND.muted};font-size:12px;line-height:1.6;">
          Questions? Reply to this email or write to <a href="mailto:hello@mail.sitarewargi.com" style="color:${BRAND.primary};">hello@mail.sitarewargi.com</a><br/>
          © ${new Date().getFullYear()} ${BRAND.name}. All rights reserved.
        </td>
      </tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function summaryBlock(d: OrderEmailData) {
  const a = d.shipping_address;
  return `
    <tr>
      <td style="padding:28px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:24px;color:${BRAND.primary};">Order #${escape(d.order_number)}</h2>
        <p style="margin:0 0 20px;color:${BRAND.muted};font-size:14px;">Placed on ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          ${itemsRows(d.items)}
        </table>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;">
          <tr><td style="padding:4px 0;color:${BRAND.muted};font-size:13px;">Subtotal</td><td style="padding:4px 0;text-align:right;font-size:13px;">${inr(d.subtotal)}</td></tr>
          <tr><td style="padding:4px 0;color:${BRAND.muted};font-size:13px;">Shipping</td><td style="padding:4px 0;text-align:right;font-size:13px;">${d.shipping_fee === 0 ? "Free" : inr(d.shipping_fee)}</td></tr>
          <tr><td style="padding:10px 0 0;border-top:1px solid ${BRAND.border};font-weight:700;font-size:15px;">Total</td><td style="padding:10px 0 0;border-top:1px solid ${BRAND.border};text-align:right;font-weight:700;font-size:15px;">${inr(d.total)}</td></tr>
        </table>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid ${BRAND.border};">
          <tr>
            <td style="padding:18px 0;width:50%;vertical-align:top;">
              <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND.muted};margin-bottom:8px;">Shipping to</div>
              <div style="font-size:13px;line-height:1.6;color:${BRAND.primary};">
                <strong>${escape(a.full_name)}</strong><br/>
                ${escape(a.line1)}<br/>
                ${a.line2 ? `${escape(a.line2)}<br/>` : ""}
                ${escape(a.city)}, ${escape(a.state)} ${escape(a.pincode)}<br/>
                ${escape(a.country)}<br/>
                ${escape(a.phone)}
              </div>
            </td>
            <td style="padding:18px 0;width:50%;vertical-align:top;">
              <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND.muted};margin-bottom:8px;">Payment</div>
              <div style="font-size:13px;color:${BRAND.primary};">${d.payment_method === "cod" ? "Cash on Delivery" : d.payment_method === "razorpay" ? "Paid online (Razorpay)" : escape(d.payment_method)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>`;
}

export function customerOrderEmail(d: OrderEmailData) {
  const inner = `
    <tr>
      <td style="padding:32px 28px 8px;text-align:center;">
        <h1 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:28px;color:${BRAND.primary};">Thank you, ${escape(d.customer_name.split(" ")[0] || "friend")}!</h1>
        <p style="margin:0;color:${BRAND.muted};font-size:14px;line-height:1.6;">We've received your order and our team is preparing it with care. You'll get another email once it ships.</p>
      </td>
    </tr>
    ${summaryBlock(d)}`;
  return {
    subject: `Order confirmed • #${d.order_number} — ${BRAND.name}`,
    html: shell(`Order #${d.order_number}`, `Thanks for your order — total ${inr(d.total)}`, inner),
  };
}

export function adminOrderEmail(d: OrderEmailData) {
  const inner = `
    <tr>
      <td style="padding:28px 28px 0;">
        <div style="background:${BRAND.softBg};border:1px solid ${BRAND.border};border-radius:6px;padding:14px 16px;font-size:13px;color:${BRAND.primary};">
          <strong>New order received</strong><br/>
          <span style="color:${BRAND.muted};">From ${escape(d.customer_name)} · ${escape(d.customer_email)} · ${escape(d.customer_phone)}</span>
        </div>
      </td>
    </tr>
    ${summaryBlock(d)}`;
  return {
    subject: `🛍️ New order #${d.order_number} • ${inr(d.total)} — ${escape(d.customer_name)}`,
    html: shell(`New order #${d.order_number}`, `New order from ${d.customer_name} • ${inr(d.total)}`, inner),
  };
}
