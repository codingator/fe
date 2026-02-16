"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { MultiSelectChips } from "@/components/editor/MultiSelectChips";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { SchedulePanel } from "@/components/editor/SchedulePanel";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import { useFeedStore } from "@/stores/feed";
import { getFeed } from "@/lib/api/feeds";
import api from "@/lib/api";

interface ChecklistItem {
  text: string;
  checked: boolean;
}

interface ScheduleData {
  title: string;
  startAt: string;
  endAt: string;
  isAllDay: boolean;
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <EditorContent />
    </Suspense>
  );
}

function EditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editFeedId = searchParams.get("feedId");

  const spaces = useSpaceStore((s) => s.spaces);
  const currentSpaceId = useSpaceStore((s) => s.currentSpaceId);
  const showToast = useUiStore((s) => s.showToast);
  const fetchFeeds = useFeedStore((s) => s.fetchFeeds);

  const [selectedSpaceIds, setSelectedSpaceIds] = useState<number[]>(
    currentSpaceId ? [currentSpaceId] : []
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [contentType, setContentType] = useState<"text" | "photo" | "checklist">("text");
  const [checklist, setChecklist] = useState<ChecklistItem[]>([{ text: "", checked: false }]);
  const [schedule, setSchedule] = useState<ScheduleData | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Load existing feed for edit mode
  useEffect(() => {
    if (!editFeedId) return;
    (async () => {
      try {
        const feed = await getFeed(Number(editFeedId));
        setTitle(feed.title || "");
        setContent(feed.content || "");
        if (feed.metadata) {
          const meta = JSON.parse(feed.metadata);
          if (meta.type === "checklist" && meta.checklist) {
            setContentType("checklist");
            setChecklist(meta.checklist);
          }
          if (meta.schedule) {
            setSchedule(meta.schedule);
          }
        }
        if (feed.images.length > 0) {
          setContentType("photo");
          setImagePreviews(feed.images.map((img) => img.url));
        }
      } catch {
        showToast("피드를 불러올 수 없습니다.", "error");
      }
    })();
  }, [editFeedId, showToast]);

  const handleAddImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      setImageFiles((prev) => [...prev, ...files]);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => setImagePreviews((prev) => [...prev, reader.result as string]);
        reader.readAsDataURL(file);
      });
    };
    input.click();
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const addChecklistItem = () => {
    setChecklist((prev) => [...prev, { text: "", checked: false }]);
  };

  const updateChecklistItem = (index: number, text: string) => {
    setChecklist((prev) => prev.map((item, i) => (i === index ? { ...item, text } : item)));
  };

  const removeChecklistItem = (index: number) => {
    if (checklist.length <= 1) return;
    setChecklist((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (selectedSpaceIds.length === 0) {
      showToast("그룹을 선택해주세요.", "error");
      return;
    }
    if (!title.trim() && !content.trim() && contentType !== "checklist" && imageFiles.length === 0) {
      showToast("내용을 입력해주세요.", "error");
      return;
    }

    setLoading(true);
    try {
      const metadata: Record<string, unknown> = { type: contentType };
      if (contentType === "checklist") {
        metadata.checklist = checklist.filter((item) => item.text.trim());
      }
      if (schedule) {
        metadata.schedule = schedule;
      }

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());
      formData.append("metadata", JSON.stringify(metadata));
      selectedSpaceIds.forEach((id) => formData.append("spaceIds", String(id)));
      imageFiles.forEach((file) => formData.append("images", file));

      if (editFeedId) {
        await api.put(`/feeds/${editFeedId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showToast("수정되었습니다.", "success");
      } else {
        await api.post("/feeds", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showToast("작성되었습니다.", "success");
      }

      if (currentSpaceId) fetchFeeds(currentSpaceId);
      router.back();
    } catch {
      showToast("저장에 실패했습니다.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopBar
        title={editFeedId ? "수정하기" : "글쓰기"}
        showBack
        rightContent={
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            {loading ? "저장 중..." : editFeedId ? "수정" : "등록"}
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto px-4 pt-4">
        {/* Space selector */}
        <MultiSelectChips
          spaces={spaces}
          selectedIds={selectedSpaceIds}
          onChange={setSelectedSpaceIds}
        />

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="제목 (선택)"
          className="mt-4 w-full border-b border-border bg-transparent pb-3 text-lg font-bold text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
        />

        {/* Content area by type */}
        {contentType === "text" && (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="내용을 입력하세요..."
            className="mt-3 min-h-[200px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted focus:outline-none"
          />
        )}

        {contentType === "photo" && (
          <div className="mt-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="사진에 대한 설명을 작성하세요..."
              className="mb-3 min-h-[80px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative">
                  <img src={src} alt="" className="h-24 w-24 rounded-xl object-cover" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-error text-[10px] text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={handleAddImage}
                className="flex h-24 w-24 items-center justify-center rounded-xl border-2 border-dashed border-border text-muted"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {contentType === "checklist" && (
          <div className="mt-4 space-y-2">
            {checklist.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-border" />
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => updateChecklistItem(i, e.target.value)}
                  placeholder="항목 입력..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addChecklistItem();
                    }
                  }}
                />
                {checklist.length > 1 && (
                  <button onClick={() => removeChecklistItem(i)} className="text-muted">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addChecklistItem}
              className="flex items-center gap-2 text-sm text-primary"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              항목 추가
            </button>
          </div>
        )}

        {/* Schedule panel */}
        <div className="mt-4">
          <SchedulePanel value={schedule} onChange={setSchedule} />
        </div>
      </div>

      {/* Bottom toolbar */}
      <EditorToolbar
        activeType={contentType}
        onTypeChange={setContentType}
        onAddImage={handleAddImage}
        onToggleSchedule={() => setSchedule(schedule ? null : { title: "", startAt: new Date().toISOString().slice(0, 16), endAt: new Date().toISOString().slice(0, 16), isAllDay: false })}
        hasSchedule={!!schedule}
      />
    </div>
  );
}
