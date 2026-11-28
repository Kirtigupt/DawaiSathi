"use client";

import { track } from "@/lib/posthog";

interface Props {
  medicineName: string;
}

const AFFILIATE_TEMPLATES: Record<string, string | undefined> = {
  "1mg": process.env.NEXT_PUBLIC_AFFILIATE_URL_1MG,
  PharmEasy: process.env.NEXT_PUBLIC_AFFILIATE_URL_PHARMEASY,
  Apollo: process.env.NEXT_PUBLIC_AFFILIATE_URL_APOLLO,
  Netmeds: process.env.NEXT_PUBLIC_AFFILIATE_URL_NETMEDS,
};

const STORES = [
  {
    name: "1mg",
    plainUrl: (e: string) =>
      `https://www.1mg.com/search/all?name=${e}&utm_source=dawaisathi&utm_medium=app&utm_campaign=order_online`,
  },
  {
    name: "PharmEasy",
    plainUrl: (e: string) =>
      `https://pharmeasy.in/search/all?name=${e}&utm_source=dawaisathi&utm_medium=app&utm_campaign=order_online`,
  },
  {
    name: "Apollo",
    plainUrl: (e: string) =>
      `https://www.apollopharmacy.in/search-medicines/${e}?utm_source=dawaisathi&utm_medium=app&utm_campaign=order_online`,
  },
  {
    name: "Netmeds",
    plainUrl: (e: string) =>
      `https://www.netmeds.com/catalogsearch/result?q=${e}&utm_source=dawaisathi&utm_medium=app&utm_campaign=order_online`,
  },
];

function buildHref(
  storeName: string,
  plainUrl: string
): { href: string; monetized: boolean } {
  const template = AFFILIATE_TEMPLATES[storeName];
  if (!template) return { href: plainUrl, monetized: false };
  return {
    href: template.replace("{url}", encodeURIComponent(plainUrl)),
    monetized: true,
  };
}

export default function BuyMedicineLinks({ medicineName }: Props) {
  const encoded = encodeURIComponent(medicineName);

  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "#12242e",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#a8bec9"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <span className="text-sm font-medium text-text-primary">
          Order Online
        </span>
        <span className="text-xs text-muted">· Compare prices</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STORES.map((store) => {
          const { href, monetized } = buildHref(
            store.name,
            store.plainUrl(encoded)
          );
          return (
            <a
              key={store.name}
              href={href}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                track("buy_link_clicked", {
                  store: store.name,
                  medicine: medicineName,
                  monetized,
                })
              }
              className="flex flex-col items-center py-3 px-2 rounded-xl transition-all hover:bg-accent/10"
              style={{
                border: "1px solid rgba(251,226,167,0.28)",
                background: "rgba(251,226,167,0.04)",
              }}
            >
              <span className="text-sm font-semibold text-accent">
                {store.name}
              </span>
              <span className="text-[11px] mt-0.5 text-accent/60">
                Check price ↗
              </span>
            </a>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-muted">
        Prices and availability vary by pin code. Always purchase from licensed pharmacies.
      </p>
    </div>
  );
}
