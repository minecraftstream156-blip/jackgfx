import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { PORTFOLIO, BLOG } from "@/lib/site-data";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/about" },
          { path: "/services" },
          { path: "/portfolio" },
          { path: "/projects" },
          { path: "/blog" },
          { path: "/contact" },
          { path: "/faq" },
          ...PORTFOLIO.map((p) => ({ path: `/portfolio/${p.slug}` })),
          ...BLOG.map((b) => ({ path: `/blog/${b.slug}` })),
        ];
        const urls = entries
          .map(
            (e: any) =>
              `  <url>\n    <loc>${BASE_URL}${e.path}</loc>${e.changefreq ? `\n    <changefreq>${e.changefreq}</changefreq>` : ""}${e.priority ? `\n    <priority>${e.priority}</priority>` : ""}\n  </url>`,
          )
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});