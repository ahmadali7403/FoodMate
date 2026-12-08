import { AlertCircle, RefreshCw } from "lucide-react";

export function ErrorState({
  title = "Something went wrong",
  message = "Unable to load data right now. Please try again.",
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-error/30 bg-error/5 px-6 py-10 text-center">
      <AlertCircle className="h-9 w-9 text-error mb-2.5" />
      <h3 className="text-base font-bold text-text">{title}</h3>
      <p className="mt-1 max-w-md text-xs sm:text-sm text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
