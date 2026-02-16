interface EmptyStateProps {
  icon?: string;
  message: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = "📝",
  message,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span className="text-4xl">{icon}</span>
      <p className="text-sm text-muted">{message}</p>
      {description && <p className="text-xs text-muted/70">{description}</p>}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
