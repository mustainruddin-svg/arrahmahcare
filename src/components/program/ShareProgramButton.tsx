"use client";

import { useState } from "react";
import { Send, Check } from "lucide-react";

export function ShareProgramButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or share unsupported, fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={copied ? "Tautan disalin" : "Bagikan program"}
      className="h-10 min-w-[40px] px-3 rounded-2xl bg-white/95 border border-border shadow-xs flex items-center justify-center gap-1.5 text-xs font-semibold text-text-primary hover:text-brand-sky-dark transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 text-emerald-600" />
          <span className="text-emerald-700">Disalin</span>
        </>
      ) : (
        <Send className="w-4 h-4" />
      )}
    </button>
  );
}
