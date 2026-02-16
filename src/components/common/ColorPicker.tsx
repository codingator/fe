"use client";

const PRESET_COLORS = [
  "#FF8A80", "#FF5252", "#E040FB", "#7C4DFF",
  "#536DFE", "#448AFF", "#0D9488", "#00C853",
  "#FFD740", "#FF6D00", "#8D6E63", "#78909C",
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-3">
      {PRESET_COLORS.map((color) => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className="flex h-10 w-10 items-center justify-center rounded-full transition-transform"
          style={{ backgroundColor: color }}
        >
          {value === color && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
