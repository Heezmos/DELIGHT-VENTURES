import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "jsr:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function clean(value: unknown, max = 5000): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  return v ? v.slice(0, max) : null;
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
}

async function safelySendEmail(payload: Record<string, unknown>, label: string) {
  try { return await sendEmail(payload); }
  catch (error) { console.error(`${label} delivery failed`, error); return { skipped: true, reason: "delivery_failed" }; }
}

async function sendEmail(payload: Record<string, unknown>) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return { skipped: true, reason: "RESEND_API_KEY not configured" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Email delivery failed: ${JSON.stringify(data)}`);
  return { skipped: false, data };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const secretKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!secretKey) return json({ error: "Server configuration error" }, 500);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const body = await req.json();
    const fullName = clean(body.full_name, 120);
    const email = clean(body.email, 320)?.toLowerCase() || null;
    const organization = clean(body.organization, 180);
    const phone = clean(body.phone, 80);
    const serviceInterest = clean(body.service_interest, 160);
    const preferredContactMethod = clean(body.preferred_contact_method, 20);
    const message = clean(body.message, 5000);
    const consent = body.consent === true;
    const honeypot = clean(body.company_website, 300);

    if (honeypot) return json({ ok: true });
    if (!fullName || fullName.length < 2) return json({ error: "Please enter your name." }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
    if (!message || message.length < 10) return json({ error: "Please enter a message of at least 10 characters." }, 400);
    if (!consent) return json({ error: "Consent is required before submitting." }, 400);
    if (preferredContactMethod && !["email", "phone", "whatsapp"].includes(preferredContactMethod)) {
      return json({ error: "Invalid preferred contact method." }, 400);
    }

    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ipSource = forwarded || req.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = await sha256(`${ipSource}:${Deno.env.get("CONTACT_RATE_SALT") || "dvl-contact-v1"}`);

    const { data: allowed, error: rateError } = await supabase.rpc("consume_contact_rate_limit", {
      p_ip_hash: ipHash,
      p_limit: 5,
      p_window_minutes: 15,
    });
    if (rateError) throw rateError;
    if (!allowed) return json({ error: "Too many messages. Please try again later." }, 429);

    const { data: contact, error: insertError } = await supabase
      .from("contact_messages")
      .insert({
        full_name: fullName,
        email,
        organization,
        phone,
        service_interest: serviceInterest,
        preferred_contact_method: preferredContactMethod,
        message,
        consent,
        source: "website",
        ip_hash: ipHash,
        user_agent: clean(req.headers.get("user-agent"), 1000),
      })
      .select("id, reference_no, created_at")
      .single();
    if (insertError) throw insertError;


    // Persist the Hub event before responding. The visitor's enquiry is already
    // safely stored; delivery and email work continue in a background task.
    const eventId = `dvl-website-lead-${contact.id}`;
    const { data: createdLead } = await supabase
      .from("website_leads")
      .select("id")
      .eq("contact_message_id", contact.id)
      .maybeSingle();
    const eventPayload = {
      contactMessageId: contact.id,
      referenceNo: contact.reference_no,
      leadId: createdLead?.id || null,
      fullName,
      email,
      organization,
      phone,
      serviceInterest,
      preferredContactMethod,
      message,
      source: "website",
    };

    let outboxId: string | null = null;
    try {
      const { data: outbox, error: outboxError } = await supabase
        .from("website_hub_reporting_outbox")
        .upsert({
          event_id: eventId,
          event_type: "lead.created",
          occurred_at: contact.created_at,
          payload: eventPayload,
          delivery_status: "pending",
          last_error: null,
        }, { onConflict: "event_id" })
        .select("id")
        .single();
      if (outboxError) throw outboxError;
      outboxId = outbox.id;
    } catch (queueError) {
      console.error("Website enquiry saved but Hub event could not be queued", {
        contactId: contact.id,
        error: queueError instanceof Error ? queueError.message : String(queueError),
      });
    }

    const fromEmail = Deno.env.get("DVL_FROM_EMAIL") || "Delight Ventures <onboarding@resend.dev>";
    const inboxEmail = Deno.env.get("DVL_INBOX_EMAIL");

    // Do not make the visitor wait for third-party APIs. Supabase keeps this
    // task alive after the HTTP response is returned.
    EdgeRuntime.waitUntil((async () => {
      if (outboxId) {
        try {
          const { data: hubConfig, error: configError } = await supabase
            .from("website_hub_integration_config")
            .select("hub_function_url,hub_publishable_key,source_token")
            .eq("id", true)
            .single();
          if (configError) throw configError;

          let lastError = "Management Hub did not accept the event.";
          for (let attempt = 1; attempt <= 3; attempt++) {
            await supabase.from("website_hub_reporting_outbox")
              .update({ attempts: attempt, updated_at: new Date().toISOString() })
              .eq("id", outboxId);
            try {
              const response = await fetch(hubConfig.hub_function_url, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "apikey": hubConfig.hub_publishable_key,
                  "x-dvl-source-token": hubConfig.source_token,
                },
                body: JSON.stringify({
                  sourceKey: "dvl-website",
                  eventId,
                  eventType: "lead.created",
                  schemaVersion: 1,
                  occurredAt: contact.created_at,
                  payload: eventPayload,
                }),
              });
              const result = await response.json().catch(() => ({}));
              if (response.ok && result.accepted === true) {
                await supabase.from("website_hub_reporting_outbox")
                  .update({
                    delivery_status: "delivered",
                    hub_receipt_id: result.receiptId || null,
                    delivered_at: new Date().toISOString(),
                    last_error: null,
                    updated_at: new Date().toISOString(),
                  })
                  .eq("id", outboxId);
                lastError = "";
                break;
              }
              lastError = `Hub returned ${response.status}: ${JSON.stringify(result).slice(0, 500)}`;
            } catch (dispatchError) {
              lastError = dispatchError instanceof Error ? dispatchError.message : "Hub dispatch failed.";
            }
            if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
          }
          if (lastError) {
            await supabase.from("website_hub_reporting_outbox")
              .update({
                delivery_status: "failed",
                last_error: lastError.slice(0, 1000),
                updated_at: new Date().toISOString(),
              })
              .eq("id", outboxId);
            console.error("Management Hub reporting needs retry", { eventId, error: lastError });
          }
        } catch (reportingError) {
          console.error("Management Hub reporting background task failed", reportingError);
          await supabase.from("website_hub_reporting_outbox")
            .update({
              delivery_status: "failed",
              last_error: reportingError instanceof Error ? reportingError.message.slice(0, 1000) : "Hub reporting failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", outboxId);
        }
      }

      if (inboxEmail) {
        await safelySendEmail({
          from: fromEmail,
          to: [inboxEmail],
          reply_to: email,
          subject: `New website enquiry ${contact.reference_no}`,
          html: `<h2>New Delight Ventures enquiry</h2><p><strong>Reference:</strong> ${escapeHtml(contact.reference_no)}</p><p><strong>Name:</strong> ${escapeHtml(fullName)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Organization:</strong> ${escapeHtml(organization || "—")}</p><p><strong>Phone/WhatsApp:</strong> ${escapeHtml(phone || "—")}</p><p><strong>Service:</strong> ${escapeHtml(serviceInterest || "—")}</p><p><strong>Preferred contact:</strong> ${escapeHtml(preferredContactMethod || "email")}</p><hr><p>${escapeHtml(message).replace(/\\n/g, "<br>")}</p>`,
        }, "admin notification");
      }

      await safelySendEmail({
        from: fromEmail,
        to: [email],
        subject: `We received your message — ${contact.reference_no}`,
        html: `<h2>Thank you for contacting Delight Ventures</h2><p>Hello ${escapeHtml(fullName)},</p><p>We have received your message and our team will review it shortly.</p><p><strong>Your enquiry reference is ${contact.reference_no}.</strong></p><p>Please keep this reference if you need to follow up.</p><p>Delight Ventures Limited<br>Build. Digitize. Elevate.</p>`,
      }, "client acknowledgement");
    })());

    return json({
      ok: true,
      reference_no: contact.reference_no,
      management_hub_reporting: outboxId ? "queued" : "pending_queue_repair",
      email_delivery: "queued",
    }, 201);
  } catch (error) {
    console.error("contact-message error", error);
    return json({ error: "We could not send your message right now. Please try again shortly." }, 500);
  }
});
