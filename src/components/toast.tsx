export function Toast({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="toast-enter fixed bottom-24 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 rounded-xl border border-border-prominent bg-surface-elevated/95 px-4 py-3 text-center font-label-md text-label-md text-text-primary shadow-2xl backdrop-blur-xl"
      role="status"
    >
      {message}
    </div>
  );
}
