export default function sitemap() {
  const baseUrl = "https://foodmate.pk";
  const routes = [
    "",
    "/search",
    "/offers",
    "/vouchers",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/refund",
    "/delete-account",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
