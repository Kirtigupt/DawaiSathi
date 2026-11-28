"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type Tab = "pharmacy" | "doctor" | "janaushadhi";
type LocationStatus = "requesting" | "granted" | "denied" | "unavailable";

const TAB_LABELS: Record<Tab, string> = {
  pharmacy: "Pharmacies",
  doctor: "Doctors",
  janaushadhi: "Jan Aushadhi",
};

const TAB_RESULT_LABELS: Record<Tab, string> = {
  pharmacy: "pharmacies",
  doctor: "doctors",
  janaushadhi: "Jan Aushadhi Kendras",
};

const MAPS_SEARCH_TERMS: Record<Tab, string> = {
  pharmacy: "pharmacy medical store",
  doctor: "doctor clinic",
  janaushadhi: "Jan Aushadhi Kendra",
};

interface Place {
  name: string;
  address?: string | null;
  rating: number | null;
  distance: string;
  open: boolean | null;
  mapsUrl: string;
}

function buildCoordMapsUrl(
  coords: { lat: number; lng: number },
  tab: Tab
): string {
  return `https://www.google.com/maps/search/${encodeURIComponent(
    MAPS_SEARCH_TERMS[tab]
  )}/@${coords.lat.toFixed(6)},${coords.lng.toFixed(6)},15z`;
}

export default function NearbyHelp() {
  const [status, setStatus] = useState<LocationStatus>("requesting");
  const [statusDetail, setStatusDetail] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("pharmacy");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [results, setResults] = useState<Record<Tab, Place[] | null>>({
    pharmacy: null,
    doctor: null,
    janaushadhi: null,
  });
  const [mapsSearchUrls, setMapsSearchUrls] = useState<
    Partial<Record<Tab, string>>
  >({});
  const [apiConfigured, setApiConfigured] = useState(true);
  const [apiError, setApiError] = useState<Record<Tab, string | null>>({
    pharmacy: null,
    doctor: null,
    janaushadhi: null,
  });
  const [fetching, setFetching] = useState(false);

  const activeTabRef = useRef<Tab>(activeTab);
  activeTabRef.current = activeTab;
  const resultsRef = useRef(results);
  resultsRef.current = results;

  const fetchResults = useCallback(
    async (
      c: { lat: number; lng: number },
      tab: Tab,
      force = false
    ) => {
      if (!force && resultsRef.current[tab] !== null) return;
      setFetching(true);
      setApiError((prev) => ({ ...prev, [tab]: null }));
      try {
        const res = await fetch("/api/nearby", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat: c.lat, lng: c.lng, type: tab }),
        });
        const data = await res.json();
        if (!res.ok) {
          setApiError((prev) => ({
            ...prev,
            [tab]: data.error || "Could not look up nearby places.",
          }));
          setResults((prev) => ({ ...prev, [tab]: [] }));
          return;
        }
        if (data.mapsSearchUrl) {
          setMapsSearchUrls((prev) => ({ ...prev, [tab]: data.mapsSearchUrl }));
        }
        if (data.configured === false) {
          setApiConfigured(false);
          setResults((prev) => ({ ...prev, [tab]: [] }));
          return;
        }
        setApiConfigured(true);
        if (data.error) {
          setApiError((prev) => ({ ...prev, [tab]: data.error }));
        }
        setResults((prev) => ({ ...prev, [tab]: data.results ?? [] }));
      } catch {
        setApiError((prev) => ({
          ...prev,
          [tab]: "Network error while loading nearby places.",
        }));
        setResults((prev) => ({ ...prev, [tab]: [] }));
      } finally {
        setFetching(false);
      }
    },
    []
  );

  const requestLocation = useCallback((targetTab?: Tab) => {
    const tabToLoad = targetTab ?? activeTabRef.current;

    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator) ||
      !navigator.geolocation
    ) {
      setCoords(null);
      setStatus("unavailable");
      setStatusDetail("Your browser does not support geolocation.");
      return;
    }

    setStatus("requesting");
    setStatusDetail("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const freshCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCoords(freshCoords);
        setStatus("granted");
        setStatusDetail("");
        // Clear any prior cached results so all tabs use the fresh coordinates
        setResults({ pharmacy: null, doctor: null, janaushadhi: null });
        setMapsSearchUrls({});
        setApiError({ pharmacy: null, doctor: null, janaushadhi: null });
        fetchResults(freshCoords, tabToLoad, true);
      },
      (err) => {
        setCoords(null);
        if (err.code === err.PERMISSION_DENIED) {
          setStatus("denied");
          setStatusDetail(
            "Location permission was denied. Enable location access in your browser settings and retry."
          );
        } else if (err.code === err.TIMEOUT) {
          setStatus("unavailable");
          setStatusDetail(
            "Location request timed out. Please check your device GPS/network and retry."
          );
        } else {
          setStatus("unavailable");
          setStatusDetail(
            "Your current location could not be determined by your device or browser."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatically request location when the user opens Nearby Help
  useEffect(() => {
    requestLocation("pharmacy");
  }, [requestLocation]);

  const handleTabClick = (tab: Tab) => {
    setActiveTab(tab);
    if (status === "granted" && coords) {
      fetchResults(coords, tab);
    } else if (status === "denied" || status === "unavailable") {
      // Keep current location error state; user can click Retry Location explicitly
    }
  };

  const tabLabel = TAB_RESULT_LABELS[activeTab];
  const coordMapsUrl = coords
    ? mapsSearchUrls[activeTab] || buildCoordMapsUrl(coords, activeTab)
    : null;

  const statusBadge = (() => {
    if (status === "requesting") {
      return {
        label: "Loading location...",
        dot: "#fbe2a7",
        bg: "rgba(251,226,167,0.1)",
        color: "#fbe2a7",
        border: "rgba(251,226,167,0.22)",
      };
    }
    if (status === "granted" && coords) {
      return {
        label: `Location detected (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
        dot: "#4ade80",
        bg: "rgba(74,222,128,0.1)",
        color: "#86efac",
        border: "rgba(74,222,128,0.22)",
      };
    }
    if (status === "denied") {
      return {
        label: "Location permission denied",
        dot: "#f87171",
        bg: "rgba(248,113,113,0.1)",
        color: "#fca5a5",
        border: "rgba(248,113,113,0.24)",
      };
    }
    return {
      label: "Location unavailable",
      dot: "#fbbf24",
      bg: "rgba(251,191,36,0.1)",
      color: "#fcd34d",
      border: "rgba(251,191,36,0.24)",
    };
  })();

  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "#12242e",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#a8bec9"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="text-sm font-medium" style={{ color: "#e2edf3" }}>
            Nearby Medical Help
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => requestLocation(activeTab)}
            disabled={status === "requesting"}
            className="text-xs px-2.5 py-1 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-accent/40 transition-colors disabled:opacity-50"
          >
            Retry Location
          </button>
          {coordMapsUrl && (
            <a
              href={coordMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs hover:underline font-medium"
              style={{ color: "#fbe2a7" }}
            >
              Open Maps ↗
            </a>
          )}
        </div>
      </div>

      {/* Location status pill */}
      <div
        className="mb-3 px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs"
        style={{
          background: statusBadge.bg,
          color: statusBadge.color,
          border: `1px solid ${statusBadge.border}`,
        }}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            status === "requesting" ? "animate-pulse" : ""
          }`}
          style={{ background: statusBadge.dot }}
        />
        <span className="truncate">{statusBadge.label}</span>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 mb-3 p-1 rounded-xl"
        style={{ background: "rgba(255,255,255,0.04)" }}
      >
        {(["pharmacy", "doctor", "janaushadhi"] as Tab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabClick(tab)}
            className="flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all"
            style={
              activeTab === tab
                ? { background: "rgba(251,226,167,0.16)", color: "#fbe2a7" }
                : { color: "#6b8a9a" }
            }
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>

      {/* States */}
      {status === "requesting" && (
        <div className="flex items-center justify-center gap-2 py-4">
          <span className="w-3.5 h-3.5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-xs text-muted">
            Detecting your current location...
          </p>
        </div>
      )}

      {(status === "denied" || status === "unavailable") && (
        <div className="flex flex-col items-center gap-2.5 py-3 px-2 text-center rounded-xl bg-white/[0.02] border border-white/5">
          <p className="text-xs font-medium text-text-primary">
            Nearby results cannot be verified without your location.
          </p>
          <p className="text-xs text-muted max-w-md leading-relaxed">
            {statusDetail} You can retry location access or open Google Maps manually and search for your area.
          </p>
          <div className="flex items-center gap-2 flex-wrap justify-center mt-1">
            <button
              type="button"
              onClick={() => requestLocation(activeTab)}
              className="text-xs px-3.5 py-1.5 rounded-lg font-semibold"
              style={{
                background: "rgba(251,226,167,0.14)",
                color: "#fbe2a7",
                border: "1px solid rgba(251,226,167,0.28)",
              }}
            >
              Retry Location
            </button>
            <a
              href="https://www.google.com/maps"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-3.5 py-1.5 rounded-lg border border-border text-text-secondary hover:text-text-primary transition-colors"
            >
              Open Google Maps manually ↗
            </a>
          </div>
        </div>
      )}

      {status === "granted" && coords && (
        <>
          {fetching && results[activeTab] === null ? (
            <div className="flex items-center justify-center gap-2 py-4">
              <span className="w-3.5 h-3.5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              <p className="text-xs text-muted">
                Searching nearby {tabLabel}...
              </p>
            </div>
          ) : apiError[activeTab] ? (
            <div className="text-center py-3 space-y-2.5">
              <p className="text-xs text-danger/90">{apiError[activeTab]}</p>
              {coordMapsUrl && (
                <a
                  href={coordMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Search {TAB_LABELS[activeTab]} near my coordinates ↗
                </a>
              )}
            </div>
          ) : !apiConfigured ? (
            <div className="text-center py-3 px-2 space-y-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <p className="text-xs text-text-secondary leading-relaxed">
                Live in-app place listings require <code className="text-accent">GOOGLE_MAPS_API_KEY</code> on the server.
                You can open Google Maps centered directly at your detected coordinates ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}):
              </p>
              {coordMapsUrl && (
                <a
                  href={coordMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.14)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.28)",
                  }}
                >
                  Search {TAB_LABELS[activeTab]} at My Location ↗
                </a>
              )}
            </div>
          ) : results[activeTab]?.length === 0 ? (
            <div className="text-center py-3 space-y-2">
              <p className="text-xs text-muted">
                No {tabLabel} found within{" "}
                {activeTab === "janaushadhi" ? "20" : "10"} km of your coordinates.
              </p>
              {coordMapsUrl && (
                <a
                  href={coordMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Search {TAB_LABELS[activeTab]} on Google Maps ↗
                </a>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {results[activeTab]?.map((place, i) => (
                <div
                  key={`${place.name}-${i}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl p-3"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: "#f0f8ff" }}
                    >
                      {place.name}
                    </p>
                    {place.address && (
                      <p className="text-[11px] text-muted mt-0.5 line-clamp-2">
                        {place.address}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1">
                      <span className="text-xs text-text-secondary">
                        {place.distance}
                      </span>
                      {place.rating !== null && (
                        <span className="text-xs" style={{ color: "#fbe2a7" }}>
                          ★ {place.rating}
                        </span>
                      )}
                      {place.open !== null && (
                        <span
                          className="text-xs font-medium"
                          style={{ color: place.open ? "#4ade80" : "#f87171" }}
                        >
                          {place.open ? "Open now" : "Closed"}
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={place.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs px-3 py-1.5 rounded-lg text-center transition-opacity hover:opacity-85 font-medium"
                    style={{
                      background: "rgba(251,226,167,0.1)",
                      color: "#fbe2a7",
                      border: "1px solid rgba(251,226,167,0.2)",
                    }}
                  >
                    Directions ↗
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
