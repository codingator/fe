import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare } from "@fortawesome/free-solid-svg-icons";

interface EmptyStateProps {
  icon?: React.ReactNode;
  message: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = <FontAwesomeIcon icon={faPenToSquare} className="text-4xl text-gray-300" />,
  message,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      {typeof icon === "string" ? <span className="text-4xl">{icon}</span> : icon}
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
