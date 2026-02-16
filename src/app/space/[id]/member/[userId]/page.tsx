"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { FeedCard } from "@/components/feed/FeedCard";
import { EmptyState } from "@/components/common/EmptyState";
import api from "@/lib/api";
import type { Feed, SpaceMember } from "@/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare } from "@fortawesome/free-solid-svg-icons";

export default function MemberFeedPage() {
  const params = useParams();
  const spaceId = Number(params.id);
  const userId = Number(params.userId);

  const [member, setMember] = useState<SpaceMember | null>(null);
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [memberData, feedData] = await Promise.all([
        api.get(`/spaces/${spaceId}/members/${userId}`) as unknown as Promise<SpaceMember>,
        api.get(`/feeds`, { params: { spaceId, writerId: userId } }) as unknown as Promise<{ feeds: Feed[] }>,
      ]);
      setMember(memberData);
      setFeeds(feedData.feeds || []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [spaceId, userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-background">
        <TopBar title="" showBack />
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title={member?.nickname || "멤버"} showBack />

      {/* Profile header */}
      {member && (
        <div className="flex flex-col items-center gap-2 px-4 pt-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-2xl font-bold text-foreground">
            {member.profileUrl ? (
              <img src={member.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              member.nickname.charAt(0)
            )}
          </div>
          <h2 className="text-base font-bold text-foreground">{member.nickname}</h2>
        </div>
      )}

      {/* Feeds */}
      <div className="mt-6">
        {feeds.length === 0 ? (
          <EmptyState
            icon={<FontAwesomeIcon icon={faPenToSquare} className="text-4xl text-gray-300" />}
            message="작성한 글이 없습니다"
          />
        ) : (
          <div className="space-y-3 px-4">
            {feeds.map((feed) => (
              <FeedCard key={feed.id} feed={feed} viewMode="card" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
