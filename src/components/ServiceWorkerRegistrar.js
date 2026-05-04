"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("[Cars Club SW] Registered:", reg.scope);
        })
        .catch((err) => {
          console.warn("[Cars Club SW] Registration failed:", err);
        });
    }
  }, []);

  return null;
}
