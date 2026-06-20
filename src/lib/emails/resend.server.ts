// Server-only Resend client. Do NOT import from client code.
// RESEND_API_KEY is read at call time so missing-key errors don't crash module load.

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export type SendEmailInput = {
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
  reply_to?: string | string[];
  bcc?: string | string[];
};

const DEFAULT_FROM = "Sitare Wargi <hello@mail.sitarewargi.com>";

export async function sendEmail(input: SendEmailInput): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY not set — skipping send to", input.to);
    return { ok: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from ?? DEFAULT_FROM,
        to: Array.isArray(input.to) ? input.to : [input.to],
        subject: input.subject,
        html: input.html,
        reply_to: input.reply_to,
        bcc: input.bcc,
      }),
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("[email] Resend error", res.status, json);
      return { ok: false, error: json?.message ?? `HTTP ${res.status}` };
    }
    return { ok: true, id: json?.id ?? "" };
  } catch (e: any) {
    console.error("[email] send failed", e);
    return { ok: false, error: e?.message ?? "send failed" };
  }
}
