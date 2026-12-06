"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function InteractionTracking() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) return trackEvent("phone_click");
      if (href.startsWith("mailto:")) return trackEvent("email_click");
      if (!/^https?:/i.test(href)) return;
      try {
        const host = new URL(href).hostname.toLowerCase();
        if (host === "wa.me") trackEvent("whatsapp_click");
        else if (host === "triumphallifetimestore.com" || host === "www.triumphallifetimestore.com") trackEvent("store_click");
        else if (host === "triumphallifetimerealestate.com" || host === "www.triumphallifetimerealestate.com") trackEvent("real_estate_click");
      } catch { /* Ignore malformed external links. */ }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
