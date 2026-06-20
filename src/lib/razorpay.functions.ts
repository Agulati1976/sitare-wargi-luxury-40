import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createHmac } from "crypto";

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

const createSchema = z.object({
  email: z.string().email().max(200),
  shipping: addressSchema,
  items: z.array(itemSchema).min(1).max(50),
  shipping_fee: z.number().min(0).max(99999).default(0),
});

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => createSchema.parse(d))
  .handler(async ({ data }) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) throw new Error("Razorpay keys not configured");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin;

    const subtotal = data.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee = 0;
    const total = subtotal + shippingFee;
    const amountPaise = Math.round(total * 100);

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

    // Create the local order first
    const { data: order, error: orderErr } = await db.from("orders").insert({
      customer_id: customerId,
      email: data.email,
      phone: data.shipping.phone,
      subtotal,
      shipping: shippingFee,
      total,
      shipping_address: data.shipping,
      billing_address: data.shipping,
      payment_method: "razorpay",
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

    // Create Razorpay order
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: String(order.order_number),
        notes: { order_id: order.id, email: data.email },
      }),
    });
    const rzpBody: any = await rzpRes.json();
    if (!rzpRes.ok) {
      console.error("[razorpay] create order failed", rzpBody);
      throw new Error(rzpBody?.error?.description ?? "Failed to create Razorpay order");
    }

    await db.from("orders").update({ razorpay_order_id: rzpBody.id }).eq("id", order.id);

    return {
      order_id: order.id,
      order_number: order.order_number,
      razorpay_order_id: rzpBody.id as string,
      amount: amountPaise,
      currency: "INR",
      key_id: keyId,
    };
  });

const verifySchema = z.object({
  order_id: z.string().uuid(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => verifySchema.parse(d))
  .handler(async ({ data }) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) throw new Error("Razorpay keys not configured");

    const expected = createHmac("sha256", keySecret)
      .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
      .digest("hex");
    if (expected !== data.razorpay_signature) {
      throw new Error("Invalid payment signature");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin;

    const { data: order, error } = await db.from("orders").update({
      razorpay_payment_id: data.razorpay_payment_id,
      razorpay_signature: data.razorpay_signature,
      payment_status: "paid",
      status: "paid",
    }).eq("id", data.order_id).eq("razorpay_order_id", data.razorpay_order_id)
      .select("id, order_number, email, phone, total, subtotal, shipping, shipping_address")
      .single();
    if (error || !order) throw new Error(error?.message ?? "Order not found");

    // Decrement stock now that payment is confirmed
    const { data: oItems } = await db.from("order_items").select("product_id, variant_id, quantity").eq("order_id", order.id);
    for (const i of oItems ?? []) {
      const variantId = i.variant_id as string | null;
      const productId = i.product_id as string | null;
      if (variantId) {
        const { data: v } = await db.from("product_variants").select("stock").eq("id", variantId).single();
        if (v) await db.from("product_variants").update({ stock: Math.max(0, v.stock - i.quantity) }).eq("id", variantId);
      } else if (productId) {
        const { data: p } = await db.from("products").select("stock, track_inventory").eq("id", productId).single();
        if (p && p.track_inventory) {
          await db.from("products").update({ stock: Math.max(0, p.stock - i.quantity) }).eq("id", productId);
        }
      }
    }

    // Send order confirmation emails
    try {
      const { sendEmail } = await import("./emails/resend.server");
      const { customerOrderEmail, adminOrderEmail } = await import("./emails/templates.server");
      const { data: itemRows } = await db.from("order_items").select("name, variant_label, quantity, price, image_url").eq("order_id", order.id);
      const addr: any = order.shipping_address ?? {};
      const payload = {
        order_number: order.order_number as string,
        customer_name: addr.full_name ?? "",
        customer_email: order.email as string,
        customer_phone: (order.phone as string) ?? addr.phone ?? "",
        items: (itemRows ?? []).map((i) => ({
          name: i.name,
          variant_label: i.variant_label ?? null,
          quantity: i.quantity,
          price: Number(i.price),
          image_url: i.image_url ?? null,
        })),
        subtotal: Number(order.subtotal),
        shipping_fee: Number(order.shipping),
        total: Number(order.total),
        shipping_address: { ...addr, country: addr.country ?? "India" },
        payment_method: "razorpay",
      };
      const customer = customerOrderEmail(payload);
      const admin = adminOrderEmail(payload);
      await Promise.allSettled([
        sendEmail({ to: order.email as string, subject: customer.subject, html: customer.html, reply_to: "hello@mail.sitarewargi.com" }),
        sendEmail({ to: "hello@mail.sitarewargi.com", subject: admin.subject, html: admin.html, reply_to: order.email as string }),
      ]);
    } catch (e) {
      console.error("[razorpay] order emails failed", e);
    }

    return { order_id: order.id, order_number: order.order_number };
  });
