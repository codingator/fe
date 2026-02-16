"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { FeedbackCard } from "@/components/common/FeedbackCard";
import { EmptyState } from "@/components/common/EmptyState";
import api from "@/lib/api";
import type { Feedback } from "@/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCommentDots } from "@fortawesome/free-solid-svg-icons";

export default function FeedbacksPage() {
  const router = useRouter();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = (await api.get("/feedbacks")) as unknown as { feedbacks: Feedback[] };
        setFeedbacks(data.feedbacks || []);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-dvh bg-background">
      <TopBar
        title="피드백"
        showBack
        rightContent={
          <button
            onClick={() => router.push("/feedbacks/new")}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
          >
            작성
          </button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : feedbacks.length === 0 ? (
        <EmptyState
          icon={<FontAwesomeIcon icon={faCommentDots} className="text-4xl text-gray-300" />}
          message="피드백이 없습니다"
          actionLabel="피드백 작성하기"
          onAction={() => router.push("/feedbacks/new")}
        />
      ) : (
        <div className="space-y-3 px-4 pt-4">
          {feedbacks.map((fb) => (
            <FeedbackCard key={fb.id} feedback={fb} />
          ))}
        </div>
      )}
    </div>
  );
}
