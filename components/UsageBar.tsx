"use client";

export default function UsageBar({
  savedCount,
  isGuest = false,
  guestUsed = 0,
  guestLimit = 2,
  onSignInClick,
}: {
  savedCount?: number;
  isGuest?: boolean;
  guestUsed?: number;
  guestLimit?: number;
  onSignInClick?: () => void;
}) {
  if (isGuest) {
    return (
      <div className="flex items-center justify-between gap-2 text-xs rounded-full px-3.5 py-1.5 border border-accent/25 bg-accent/5 text-accent shadow-sm">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span className="font-medium">
            {guestUsed === 0
              ? "✨ 2 free medicine searches remaining"
              : guestUsed === 1
              ? "✨ 1 free medicine search remaining (1 of 2 used)"
              : "Free guest searches: 2 of 2 used"}
          </span>
        </div>
        {guestUsed >= guestLimit ? (
          <button
            type="button"
            onClick={onSignInClick}
            className="text-[11px] underline text-text-primary hover:text-accent transition-colors font-medium cursor-pointer"
          >
            Sign in for unlimited
          </button>
        ) : (
          <span className="text-[11px] text-accent-dim hidden sm:inline">
            Guest mode · No login required
          </span>
        )}
      </div>
    );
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
