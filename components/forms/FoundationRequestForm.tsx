"use client";

import Script from "next/script";
import Link from "next/link";
import { FormEvent, useEffect, useId, useState } from "react";
import { trackEvent } from "@/lib/analytics";

declare global {
  interface Window {
    tlgFoundationTurnstileVerified?: (token: string) => void;
    tlgFoundationTurnstileExpired?: () => void;
  }
}

export default function FoundationRequestForm({ siteKey }: { siteKey?: string }) {
  const id = useId().replace(/:/g, "");
  const [token, setToken] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    window.tlgFoundationTurnstileVerified = setToken;
    window.tlgFoundationTurnstileExpired = () => setToken("");
    return () => {
      delete window.tlgFoundationTurnstileVerified;
      delete window.tlgFoundationTurnstileExpired;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const requestType = String(data.assistance_type || "");
    const preferredContact = String(data.preferred_contact || "");
    const detail = String(data.request_description || "").trim();
    if (!requestType || !preferredContact || detail.length < 10 || !token) {
      setState("error");
      setError("Complete the required fields and security check before sending your request.");
      return;
    }
    setState("sending");
    setError("");
    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      country: data.country,
      service: "Charity Foundation",
      formType: "contact",
      message: `Foundation assistance request\nType of assistance: ${requestType}\nPreferred contact: ${preferredContact}\nRequest: ${detail}`,
      consent: data.consent,
      company_website: data.company_website,
      turnstile_token: token,
    };
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Your request could not be sent. Please try again.");
      form.reset();
      setState("success");
      trackEvent("foundation_request_submit", { form_type: "foundation" });
    } catch (cause) {
      setState("error");
      setError(cause instanceof Error ? cause.message : "Your request could not be sent. Please try again.");
    }
  }

  if (state === "success") {
    return <div role="status" aria-live="polite" className="rounded-xl border border-green-300 bg-green-50 p-7 text-green-900"><h3 className="mb-2 font-serif text-2xl">Request received</h3><p>Thank you for submitting your request. Your information has been received for review. Our team will contact you where appropriate.</p></div>;
  }

  const field = "mt-2 w-full rounded-md border border-tlg-stone bg-white p-3 font-normal normal-case tracking-normal text-tlg-midnight";
  const label = "block text-xs font-bold uppercase tracking-widest text-tlg-midnight";
  return <form onSubmit={submit} aria-busy={state === "sending"} className="space-y-6">
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
    <div className="grid gap-5 md:grid-cols-2">
      <label className={label}>Full name<input className={field} required name="name" autoComplete="name" maxLength={120} /></label>
      <label className={label}>Email address<input className={field} required name="email" type="email" autoComplete="email" maxLength={190} /></label>
      <label className={label}>Telephone number<input className={field} required name="phone" type="tel" autoComplete="tel" maxLength={50} /></label>
      <label className={label}>Country of residence<input className={field} required name="country" autoComplete="country-name" maxLength={100} /></label>
    </div>
    <div className="grid gap-5 md:grid-cols-2">
      <label className={label}>Type of assistance<select className={field} required name="assistance_type" defaultValue=""><option value="" disabled>Select an option</option><option value="General assistance">General assistance</option><option value="Other">Other</option></select></label>
      <label className={label}>Preferred method of contact<select className={field} required name="preferred_contact" defaultValue=""><option value="" disabled>Select an option</option><option value="Email">Email</option><option value="Telephone">Telephone</option></select></label>
    </div>
    <label className={label}>Brief description of your request<textarea className={field} required name="request_description" rows={5} minLength={10} maxLength={2000} aria-describedby="foundation-data-guidance" /></label>
    <p id="foundation-data-guidance" className="text-sm text-gray-700">Please share only what we need to understand your request. Do not include identity documents, medical or financial records, passwords or other sensitive information. Submitting a request does not guarantee assistance.</p>
    <label className="sr-only">Leave this field empty<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
    <label className="flex gap-3 text-sm text-gray-800"><input required name="consent" value="yes" type="checkbox" className="mt-1" /><span>I consent to my information being used to review and respond to this assistance request, in accordance with the <Link href="/privacy" className="underline">Privacy Policy</Link>.</span></label>
    {siteKey ? <div id={`foundation-turnstile-${id}`} className="cf-turnstile" data-sitekey={siteKey} data-callback="tlgFoundationTurnstileVerified" data-expired-callback="tlgFoundationTurnstileExpired" /> : <p role="alert" className="text-sm text-amber-800">Secure form verification is unavailable. Please contact the Group using the published email address.</p>}
    {error && <p role="alert" aria-live="assertive" className="text-sm text-red-700">{error}</p>}
    <button disabled={state === "sending" || !siteKey || !token} type="submit" className="rounded-full bg-tlg-midnight px-8 py-4 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50">{state === "sending" ? "Sending…" : "Submit Assistance Request"}</button>
  </form>;
}
