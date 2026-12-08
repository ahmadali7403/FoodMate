export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/checkout", "/account"],
      },
    ],
    sitemap: "https://foodmate.pk/sitemap.xml",
  };
}
