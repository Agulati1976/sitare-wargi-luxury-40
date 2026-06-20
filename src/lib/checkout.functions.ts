import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const addressSchema = z.object({
  full_name: z.string().min(1).max(100),
  phone: z.string().min(7).max(20),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(1).max(80),
  state: z.string().min(1).max(80),
  pincode: z.string().min(3).max(15),
  country: z.string().min(1).max(60).default("India"),
});

const itemSchema = z.object({
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().nullable().optional(),
  name: z.string().max(200),
  variant_label: z.string().max(120).nullable().optional(),
  sku: z.string().max(80).nullable().optional(),
  price: z.number().min(0),
  quantity: z.number().int().min(1).max(99),
  image_url: z.string().url().nullable().optional(),
});

const checkoutSchema = z.object({
  email: z.string().email().max(200),
  shipping: addressSchema,
  items: z.array(itemSchema).min(1).max(50),
  shipping_fee: z.number().min(0).max(99999).default(0),
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => checkoutSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin;

    const subtotal = data.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee = 0;
    const total = subtotal + shippingFee;

    // Find or create customer
    let customerId: string | null = null;
    {
      const { data: existing } = await db.from("customers").select("id").ilike("email", data.email).maybeSingle();
      if (existing) {
        customerId = existing.id;
        await db.from("customers").update({
          full_name: data.shipping.full_name,
          phone: data.shipping.phone,
        }).eq("id", existing.id);
      } else {
        const { data: ins, error } = await db.from("customers").insert({
          email: data.email,
          full_name: data.shipping.full_name,
          phone: data.shipping.phone,
        }).select("id").single();
        if (error) throw new Error(error.message);
        customerId = ins.id;
      }
    }

    const { data: order, error: orderErr } = await db.from("orders").insert({
      customer_id: customerId,
      email: data.email,
      phone: data.shipping.phone,
      subtotal,
      shipping: shippingFee,
      total,
      shipping_address: data.shipping,
      billing_address: data.shipping,
      payment_method: "cod",
      status: "pending",
      payment_status: "pending",
      fulfillment_status: "unfulfilled",
    }).select("id, order_number").single();
    if (orderErr) throw new Error(orderErr.message);

    const items = data.items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      variant_id: i.variant_id ?? null,
      name: i.name,
      variant_label: i.variant_label ?? null,
      sku: i.sku ?? null,
      price: i.price,
      quantity: i.quantity,
      image_url: i.image_url ?? null,
    }));
    const { error: itemsErr } = await db.from("order_items").insert(items);
    if (itemsErr) throw new Error(itemsErr.message);

    // Decrement variant / product stock (best effort)
    for (const i of data.items) {
      if (i.variant_id) {
        await db.rpc as any; // placeholder; using raw decrement below
        const { data: v } = await db.from("product_variants").select("stock").eq("id", i.variant_id).single();
        if (v) await db.from("product_variants").update({ stock: Math.max(0, v.stock - i.quantity) }).eq("id", i.variant_id);
      } else {
        const { data: p } = await db.from("products").select("stock, track_inventory").eq("id", i.product_id).single();
        if (p && p.track_inventory) {
          await db.from("products").update({ stock: Math.max(0, p.stock - i.quantity) }).eq("id", i.product_id);
        }
      }
    }

    // Fire-and-forget order emails (don't block checkout on email failure)
    try {
      const { sendEmail } = await import("./emails/resend.server");
      const { customerOrderEmail, adminOrderEmail } = await import("./emails/templates.server");
      const payload = {
        order_number: order.order_number as string,
        customer_name: data.shipping.full_name,
        customer_email: data.email,
        customer_phone: data.shipping.phone,
        items: data.items.map((i) => ({
          name: i.name,
          variant_label: i.variant_label ?? null,
          quantity: i.quantity,
          price: i.price,
          image_url: i.image_url ?? null,
        })),
        subtotal,
        shipping_fee: shippingFee,
        total,
        shipping_address: { ...data.shipping, country: data.shipping.country ?? "India" },
        payment_method: "cod",
      };
      const customer = customerOrderEmail(payload);
      const admin = adminOrderEmail(payload);
      await Promise.allSettled([
        sendEmail({ to: data.email, subject: customer.subject, html: customer.html, reply_to: "hello@mail.sitarewargi.com" }),
        sendEmail({ to: "hello@mail.sitarewargi.com", subject: admin.subject, html: admin.html, reply_to: data.email }),
      ]);
    } catch (e) {
      console.error("[checkout] order emails failed", e);
    }

    return { id: order.id, order_number: order.order_number };
  });
