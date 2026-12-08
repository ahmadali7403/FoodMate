import { SearchX } from "lucide-react";

export function EmptyState({ icon: Icon = SearchX, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-pinkSoft text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-text">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-xs sm:text-sm text-muted leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
