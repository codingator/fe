"use client";

import { useState } from "react";
import { toggleLike } from "@/lib/api/feeds";
import { useFeedStore } from "@/stores/feed";

interface LikeButtonProps {
  feedId: number;
  liked: boolean;
  likeCount: number;
}

export function LikeButton({ feedId, liked: initialLiked, likeCount: initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [animating, setAnimating] = useState(false);
  const updateFeed = useFeedStore((s) => s.updateFeed);

  const handleToggle = async () => {
    setAnimating(true);
    const prevLiked = liked;
    const prevCount = count;

    // Optimistic update
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);

    try {
      const result = await toggleLike(feedId);
      setLiked(result.liked);
      setCount(result.likeCount);
      updateFeed(feedId, { likeCount: result.likeCount });
    } catch {
      setLiked(prevLiked);
      setCount(prevCount);
    } finally {
      setTimeout(() => setAnimating(false), 300);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className="flex items-center gap-1 text-sm text-muted transition-colors"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        className={`${liked ? "text-error" : ""} ${animating ? "scale-125" : ""} transition-all duration-200`}
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {count > 0 && <span className={liked ? "text-error" : ""}>{count}</span>}
    </button>
  );
}
