"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export type Tab = "pharmacy" | "hospital" | "clinic" | "doctor" | "janaushadhi";
export type LocationStatus = "requesting" | "granted" | "denied" | "unavailable";

export const TAB_CONFIG: Record<
  Tab,
  { label: string; resultLabel: string; icon: string; radiusKm: number }
> = {
  pharmacy: {
    label: "Pharmacies",
    resultLabel: "pharmacies",
    icon: "💊",
    radiusKm: 10,
  },
  hospital: {
    label: "Hospitals",
    resultLabel: "hospitals",
    icon: "🏥",
    radiusKm: 15,
  },
  clinic: {
    label: "Clinics",
    resultLabel: "clinics",
    icon: "🩺",
    radiusKm: 10,
  },
  doctor: {
    label: "Doctors",
    resultLabel: "doctors",
    icon: "👨‍⚕️",
    radiusKm: 10,
  },
  janaushadhi: {
    label: "Jan Aushadhi",
    resultLabel: "Jan Aushadhi Kendras",
    icon: "🏛️",
    radiusKm: 20,
  },
};

export interface Place {
  id: string;
  name: string;
  address?: string | null;
  category: string;
  distance: string;
  distanceKm?: number;
  distanceMeters?: number;
  coordinates?: { lat: number; lng: number };
  phone?: string | null;
  mapsUrl: string;
  osmMapUrl?: string;
}

function buildDefaultMapUrl(
  coords: { lat: number; lng: number },
  tab: Tab
): string {
  const queryMap: Record<Tab, string> = {
    pharmacy: "pharmacy medical store",
    hospital: "hospital emergency",
    clinic: "medical clinic",
    doctor: "doctor clinic",
    janaushadhi: "Jan Aushadhi Kendra",
  };
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    queryMap[tab]
  )}#map=14/${coords.lat.toFixed(6)}/${coords.lng.toFixed(6)}`;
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
    hospital: null,
    clinic: null,
    doctor: null,
    janaushadhi: null,
  });
  const [searchMapUrls, setSearchMapUrls] = useState<
    Partial<Record<Tab, string>>
  >({});
  const [apiConfigured, setApiConfigured] = useState(true);
  const [apiError, setApiError] = useState<Record<Tab, string | null>>({
    pharmacy: null,
    hospital: null,
    clinic: null,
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
        if (data.searchMapUrl) {
          setSearchMapUrls((prev) => ({ ...prev, [tab]: data.searchMapUrl }));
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
        // Reset cached results for new coordinates
        setResults({
          pharmacy: null,
          hospital: null,
          clinic: null,
          doctor: null,
          janaushadhi: null,
        });
        setSearchMapUrls({});
        setApiError({
          pharmacy: null,
          hospital: null,
          clinic: null,
          doctor: null,
          janaushadhi: null,
        });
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
            "Location request timed out. Please check your GPS/network and retry."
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
  }, [fetchResults]);

  useEffect(() => {
    requestLocation("pharmacy");
  }, [requestLocation]);

  const handleTabClick = (tab: Tab) => {
    setActiveTab(tab);
    if (status === "granted" && coords) {
      fetchResults(coords, tab);
    }
  };

  const currentConfig = TAB_CONFIG[activeTab];
  const activeMapUrl = coords
    ? searchMapUrls[activeTab] || buildDefaultMapUrl(coords, activeTab)
    : null;

  const statusBadge = (() => {
    if (status === "requesting") {
      return {
        label: "Detecting location...",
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
      className="rounded-2xl p-4 sm:p-5 transition-all"
      style={{
        background: "#12242e",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              background: "rgba(251,226,167,0.12)",
              border: "1px solid rgba(251,226,167,0.25)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fbe2a7"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: "#e2edf3" }}>
              Nearby Healthcare Places
            </h3>
            <p className="text-[11px] text-muted">
              Powered by Geoapify Places & OpenStreetMap
            </p>
          </div>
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
          {activeMapUrl && (
            <a
              href={activeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs hover:underline font-medium inline-flex items-center gap-1"
              style={{ color: "#fbe2a7" }}
            >
              Search Area ↗
            </a>
          )}
        </div>
      </div>

      {/* Location status pill */}
      <div
        className="mb-3.5 px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs"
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

      {/* Category Tabs */}
      <div
        className="flex gap-1.5 mb-3.5 p-1 rounded-xl overflow-x-auto no-scrollbar"
        style={{ background: "rgba(255,255,255,0.04)" }}
      >
        {(
          [
            "pharmacy",
            "hospital",
            "clinic",
            "doctor",
            "janaushadhi",
          ] as Tab[]
        ).map((tab) => {
          const cfg = TAB_CONFIG[tab];
          const isSelected = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabClick(tab)}
              className="flex-1 min-w-[90px] py-1.5 px-2.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              style={
                isSelected
                  ? {
                      background: "rgba(251,226,167,0.18)",
                      color: "#fbe2a7",
                      border: "1px solid rgba(251,226,167,0.35)",
                    }
                  : {
                      color: "#7e97a5",
                      border: "1px solid transparent",
                    }
              }
            >
              <span>{cfg.icon}</span>
              <span>{cfg.label}</span>
            </button>
          );
        })}
      </div>

      {/* State: Location Requesting */}
      {status === "requesting" && (
        <div className="flex items-center justify-center gap-2 py-6">
          <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-xs text-muted">
            Detecting your current coordinates...
          </p>
        </div>
      )}

      {/* State: Location Denied / Unavailable */}
      {(status === "denied" || status === "unavailable") && (
        <div className="flex flex-col items-center gap-2.5 py-4 px-3 text-center rounded-xl bg-white/[0.02] border border-white/5">
          <p className="text-xs font-medium text-text-primary">
            Nearby healthcare places require location access.
          </p>
          <p className="text-xs text-muted max-w-md leading-relaxed">
            {statusDetail} You can retry granting permission or open map search manually.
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
              href="https://www.openstreetmap.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-3.5 py-1.5 rounded-lg border border-border text-text-secondary hover:text-text-primary transition-colors"
            >
              Open Web Map ↗
            </a>
          </div>
        </div>
      )}

      {/* State: Location Granted */}
      {status === "granted" && coords && (
        <>
          {fetching && results[activeTab] === null ? (
            <div className="flex items-center justify-center gap-2 py-6">
              <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              <p className="text-xs text-muted">
                Finding nearby {currentConfig.resultLabel} within {currentConfig.radiusKm} km...
              </p>
            </div>
          ) : apiError[activeTab] ? (
            <div className="text-center py-4 space-y-2.5">
              <p className="text-xs text-danger/90">
                {activeTab === "clinic" && apiError[activeTab]?.includes("400")
                  ? "No clinics found nearby."
                  : apiError[activeTab]}
              </p>
              {activeMapUrl && (
                <a
                  href={activeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Search {currentConfig.label} on OpenStreetMap ↗
                </a>
              )}
            </div>
          ) : !apiConfigured ? (
            <div className="text-center py-4 px-3 space-y-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <p className="text-xs text-text-secondary leading-relaxed">
                Live in-app healthcare listings require <code className="text-accent font-mono text-[11px]">GEOAPIFY_API_KEY</code> on the server.
                You can search directly around your coordinates ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}):
              </p>
              {activeMapUrl && (
                <a
                  href={activeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.14)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.28)",
                  }}
                >
                  Search {currentConfig.label} Near Me ↗
                </a>
              )}
            </div>
          ) : results[activeTab]?.length === 0 ? (
            <div className="text-center py-4 space-y-2.5">
              <p className="text-xs text-muted">
                {activeTab === "clinic"
                  ? `No clinics found nearby within ${currentConfig.radiusKm} km of your location.`
                  : `No ${currentConfig.resultLabel} found within ${currentConfig.radiusKm} km of your location.`}
              </p>
              {activeMapUrl && (
                <a
                  href={activeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs px-3.5 py-1.5 rounded-lg font-semibold"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Search wider area on OpenStreetMap ↗
                </a>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {results[activeTab]?.map((place, i) => (
                <div
                  key={place.id || `${place.name}-${i}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl p-3 sm:p-3.5 transition-colors"
                  style={{
                    background: "rgba(255,255,255,0.035)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs shrink-0">{currentConfig.icon}</span>
                      <p
                        className="text-sm font-semibold truncate"
                        style={{ color: "#f0f8ff" }}
                        title={place.name}
                      >
                        {place.name}
                      </p>
                    </div>

                    {place.address && (
                      <p className="text-[11px] text-muted line-clamp-2 leading-relaxed">
                        {place.address}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-md font-medium inline-flex items-center gap-1"
                        style={{
                          background: "rgba(251,226,167,0.1)",
                          color: "#fbe2a7",
                          border: "1px solid rgba(251,226,167,0.2)",
                        }}
                      >
                        📍 {place.distance}
                      </span>

                      {place.phone && (
                        <a
                          href={`tel:${place.phone}`}
                          className="text-[11px] px-2 py-0.5 rounded-md font-medium inline-flex items-center gap-1 hover:underline"
                          style={{
                            background: "rgba(74,222,128,0.1)",
                            color: "#86efac",
                            border: "1px solid rgba(74,222,128,0.25)",
                          }}
                        >
                          📞 {place.phone}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                    <a
                      href={place.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs px-3 py-1.5 rounded-lg text-center font-medium transition-all hover:brightness-110 shadow-sm"
                      style={{
                        background: "rgba(251,226,167,0.15)",
                        color: "#fbe2a7",
                        border: "1px solid rgba(251,226,167,0.3)",
                      }}
                    >
                      Directions ↗
                    </a>
                    {place.osmMapUrl && (
                      <a
                        href={place.osmMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs px-2.5 py-1.5 rounded-lg text-center font-medium border border-border text-text-secondary hover:text-text-primary hover:border-accent/30 transition-colors"
                        title="View on OpenStreetMap"
                      >
                        OSM ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
