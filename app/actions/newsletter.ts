"use server";

import { HONEYPOT_FIELD, isEmailAddress } from "@/lib/contact";
import { toLocale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/site";
import {
  isShopifyNewsletterConfigured,
  subscribeInShopify,
} from "@/lib/shopify/newsletter";
import { headers } from "next/headers";
import { clientAddress, takeToken } from "@/lib/rate-limit";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

const SUBMIT_LIMIT = { limit: 5, windowMs: 10 * 60_000 };

export type NewsletterState = "idle" | "success" | "error";

/**
 * A newsletter sign-up: a Shopify customer subscribed to email marketing
 * (30 November 2026 — the owners send it with Shopify Email; see
 * lib/shopify/newsletter.ts).
 *
 * A form that thanks the visitor and sends the address nowhere is worse than
 * having no form: someone who asked to hear from the atelier is told they will
 * and never does. So if Shopify cannot take it (not configured, a missing
 * scope, an outage), the sign-up still arrives as an email in the kitchen's
 * inbox through the Resend account the contact form uses, as it did before.
 */
export async function subscribeToNewsletter(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const read = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };

  // Answer a bot as though it worked, as the contact form does.
  if (read(HONEYPOT_FIELD)) return "success";

  const email = read("email");
  if (!isEmailAddress(email)) return "error";

  if (!takeToken(`newsletter:${clientAddress(await headers())}`, SUBMIT_LIMIT)) {
    return "error";
  }

  if (isShopifyNewsletterConfigured()) {
    try {
      await subscribeInShopify(email, toLocale(read("locale") || undefined));
      return "success";
    } catch (error) {
      console.error(
        "[newsletter] Shopify did not take the sign-up, emailing it instead",
        error,
      );
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_EMAIL_FROM;
  const to = process.env.CONTACT_EMAIL_TO;

  if (!apiKey || !from || !to) {
    console.error(
      `[newsletter] Resend is not configured — sign-up not delivered: ${email}`,
    );
    return "error";
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `${siteConfig.name} — newsletter sign-up: ${email}`,
        text: `${email} asked to receive the newsletter from the website.`,
      }),
    });

    if (!response.ok) {
      console.error(
        `[newsletter] Resend returned ${response.status}: ${await response.text()}`,
      );
      return "error";
    }
  } catch (error) {
    console.error("[newsletter] could not reach Resend", error);
    return "error";
  }

  return "success";
}
