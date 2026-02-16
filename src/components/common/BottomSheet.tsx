"use client";

import { useEffect, useRef } from "react";

interface BottomSheetProps {
  children: React.ReactNode;
  title?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function BottomSheet({ children, title, isOpen, onClose }: BottomSheetProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  const handleClose = () => {
    onClose?.();
  };

  useEffect(() => {
    if (isOpen === false) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (isOpen === false) return null;

  return (
    <div className="fixed inset-0 z-modal flex items-end justify-center">
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-black/40"
        onClick={handleClose}
      />
      <div className="relative w-full max-w-lg animate-slide-up rounded-t-2xl bg-card px-4 pb-8 pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
        {title && (
          <h2 className="mb-4 text-base font-bold text-card-foreground">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
