"use client";

import { useState } from "react";
import type { Comment } from "@/types";
import api from "@/lib/api";

interface CommentListProps {
  feedId: number;
  comments: Comment[];
  onRefresh: () => void;
}

function CommentItem({
  comment,
  feedId,
  depth,
  onReply,
  onRefresh,
}: {
  comment: Comment;
  feedId: number;
  depth: number;
  onReply: (parentId: number) => void;
  onRefresh: () => void;
}) {
  return (
    <div className={depth > 0 ? "ml-8 border-l-2 border-border pl-3" : ""}>
      <div className="py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-foreground">
            {comment.user.profileUrl ? (
              <img src={comment.user.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              comment.user.nickname.charAt(0)
            )}
          </div>
          <span className="text-sm font-semibold text-foreground">{comment.user.nickname}</span>
          <span className="text-xs text-muted">{formatRelative(comment.createdAt)}</span>
        </div>
        <p className="mt-1 text-sm text-foreground">{comment.content}</p>
        {depth < 1 && (
          <button
            onClick={() => onReply(comment.id)}
            className="mt-1 text-xs font-medium text-muted hover:text-primary"
          >
            답글 달기
          </button>
        )}
      </div>

      {/* Replies */}
      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          feedId={feedId}
          depth={depth + 1}
          onReply={onReply}
          onRefresh={onRefresh}
        />
      ))}
    </div>
  );
}

export function CommentList({ feedId, comments, onRefresh }: CommentListProps) {
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || loading) return;
    setLoading(true);
    try {
      await api.post(`/feeds/${feedId}/comments`, {
        content: content.trim(),
        parentId: replyTo,
      });
      setContent("");
      setReplyTo(null);
      onRefresh();
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const replyTarget = replyTo
    ? comments.find((c) => c.id === replyTo)?.user.nickname
    : null;

  return (
    <div>
      {/* Comment list */}
      <div className="divide-y divide-border px-4">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            feedId={feedId}
            depth={0}
            onReply={(parentId) => setReplyTo(parentId)}
            onRefresh={onRefresh}
          />
        ))}
      </div>

      {/* Input */}
      <div className="sticky bottom-0 border-t border-border bg-background px-4 pb-safe-bottom pt-2">
        {replyTo && (
          <div className="mb-1 flex items-center gap-2 text-xs text-muted">
            <span>{replyTarget}에게 답글 중</span>
            <button onClick={() => setReplyTo(null)} className="text-primary">
              취소
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="댓글을 입력하세요..."
            className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || loading}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            등록
          </button>
        </div>
      </div>
    </div>
  );
}

function formatRelative(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}일 전`;
  return new Date(dateStr).toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}
