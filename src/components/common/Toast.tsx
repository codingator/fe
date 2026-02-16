"use client";

import { useUiStore } from "@/stores/ui";

const TOAST_STYLES = {
  success: "bg-success text-white",
  error: "bg-destructive text-white",
  info: "bg-card text-card-foreground border border-border",
};

export function Toast() {
  const toast = useUiStore((s) => s.toast);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-toast flex justify-center">
      <div
        className={`pointer-events-auto rounded-xl px-5 py-3 text-sm font-medium shadow-lg ${TOAST_STYLES[toast.type]}`}
      >
        {toast.message}
      </div>
    </div>
  );
}
