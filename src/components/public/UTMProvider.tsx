"use client";

import { useEffect } from "react";

export const UTM_STORAGE_KEY = "softwave_first_touch_utm";

export interface StoredUtm {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
}

export function readStoredUtm(): StoredUtm {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredUtm) : {};
  } catch {
    return {};
  }
}

export function UTMProvider() {
  useEffect(() => {
    try {
      const existing = window.sessionStorage.getItem(UTM_STORAGE_KEY);
      if (existing) return;

      const params = new URLSearchParams(window.location.search);
      const data: StoredUtm = {};
      const src = params.get("utm_source");
      const med = params.get("utm_medium");
      const cmp = params.get("utm_campaign");
      if (src) data.utmSource = src.slice(0, 200);
      if (med) data.utmMedium = med.slice(0, 200);
      if (cmp) data.utmCampaign = cmp.slice(0, 200);
      if (document.referrer && !document.referrer.startsWith(window.location.origin)) {
        data.referrer = document.referrer.slice(0, 500);
      }

      if (Object.keys(data).length > 0) {
        window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(data));
      }
    } catch {
      // sessionStorage may be blocked in strict privacy modes
    }
  }, []);

  return null;
}
