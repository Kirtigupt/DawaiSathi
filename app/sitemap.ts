export default function sitemap() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://dawai-sathi.vercel.app"
  ).replace(/\/$/, "");
  return [
    { url: siteUrl, lastModified: new Date() },
    { url: `${siteUrl}/privacy`, lastModified: new Date() },
    { url: `${siteUrl}/terms`, lastModified: new Date() },
    { url: `${siteUrl}/disclaimer`, lastModified: new Date() },
  ];
}
