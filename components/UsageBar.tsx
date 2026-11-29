"use client";

export default function UsageBar({
  savedCount,
  isGuest = false,
}: {
  savedCount?: number;
  isGuest?: boolean;
  guestUsed?: number;
  guestLimit?: number;
  onSignInClick?: () => void;
}) {
  if (isGuest) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-2 text-xs rounded-full px-3.5 py-1.5 border border-emerald-400/20 bg-emerald-400/5 text-emerald-300">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-medium">Free &amp; unlimited medicine explanations</span>
      </div>
      {typeof savedCount === "number" && savedCount > 0 && (
        <span className="text-[11px] text-emerald-300/75 hidden sm:inline">
          {savedCount} saved
        </span>
      )}
    </div>
  );
}
