"use client";

import { useEffect } from "react";
import type { ImageInfo } from "@/types";

interface FullScreenMediaProps {
  images: ImageInfo[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function FullScreenMedia({ images, currentIndex, onClose, onChangeIndex }: FullScreenMediaProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && currentIndex > 0) onChangeIndex(currentIndex - 1);
      if (e.key === "ArrowRight" && currentIndex < images.length - 1) onChangeIndex(currentIndex + 1);
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [currentIndex, images.length, onClose, onChangeIndex]);

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center bg-black">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Counter */}
      <div className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
        {currentIndex + 1} / {images.length}
      </div>

      {/* Image */}
      <img
        src={images[currentIndex].url}
        alt=""
        className="max-h-full max-w-full object-contain"
      />

      {/* Nav arrows */}
      {currentIndex > 0 && (
        <button
          onClick={() => onChangeIndex(currentIndex - 1)}
          className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}
      {currentIndex < images.length - 1 && (
        <button
          onClick={() => onChangeIndex(currentIndex + 1)}
          className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      )}
    </div>
  );
}
