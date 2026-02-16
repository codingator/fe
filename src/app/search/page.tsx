"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FeedCard } from "@/components/feed/FeedCard";
import { useSpaceStore } from "@/stores/space";
import type { Feed } from "@/types";
import api from "@/lib/api";

export default function SearchPage() {
  const router = useRouter();
  const spaces = useSpaceStore((s) => s.spaces);
  const currentSpaceId = useSpaceStore((s) => s.currentSpaceId);

  const [query, setQuery] = useState("");
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(currentSpaceId);
  const [results, setResults] = useState<Feed[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim() || !selectedSpaceId) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = (await api.get("/feeds/search", {
        params: { spaceId: selectedSpaceId, keyword: query.trim() },
      })) as unknown as { feeds: Feed[] };
      setResults(data.feeds || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedSpaceId]);

  return (
    <div className="min-h-dvh bg-background">
      {/* Search header */}
      <div className="safe-top sticky top-0 z-sticky border-b border-border bg-background/80 px-4 pb-3 pt-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => router.back()} className="shrink-0 p-1 text-foreground">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="flex flex-1 items-center rounded-xl bg-accent px-3 py-2.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="검색어를 입력하세요"
              autoFocus
              className="ml-2 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
            />
            {query && (
              <button onClick={() => { setQuery(""); setResults([]); setSearched(false); }} className="text-muted">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Space filter */}
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {spaces.map((space) => (
            <button
              key={space.id}
              onClick={() => setSelectedSpaceId(space.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                selectedSpaceId === space.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent text-muted"
              }`}
            >
              {space.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="py-2">
        {loading && (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16">
            <span className="text-4xl">🔍</span>
            <p className="text-sm text-muted">검색 결과가 없습니다</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-3 px-4">
            {results.map((feed) => (
              <FeedCard key={feed.id} feed={feed} viewMode="card" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
