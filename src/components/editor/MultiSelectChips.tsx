"use client";

import type { Space } from "@/types";

interface MultiSelectChipsProps {
  spaces: Space[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function MultiSelectChips({ spaces, selectedIds, onChange }: MultiSelectChipsProps) {
  const toggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((v) => v !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {spaces.map((space) => {
        const selected = selectedIds.includes(space.id);
        return (
          <button
            key={space.id}
            onClick={() => toggle(space.id)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-accent text-foreground"
            }`}
          >
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: space.themeColor }}
            />
            {space.name}
          </button>
        );
      })}
    </div>
  );
}
