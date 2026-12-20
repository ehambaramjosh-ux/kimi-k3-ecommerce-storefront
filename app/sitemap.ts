import type { MetadataRoute } from "next";
import { categories, products } from "@/data/catalog";
import { posts } from "@/data/content";
import { SITE_URL } from "@/lib/seo";
import { shopifyRequest } from "@/lib/shopify";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", priority: 1 },
    { path: "/products", priority: 0.9 },
    { path: "/categories", priority: 0.8 },
    { path: "/content", priority: 0.7 },
    { path: "/support", priority: 0.5 },
    { path: "/support/faq", priority: 0.5 },
    { path: "/support/contact", priority: 0.4 },
    { path: "/support/returns", priority: 0.4 },
  ].map(({ path, priority }) => ({ url: `${SITE_URL}${path}`, lastModified: new Date(), changeFrequency: "weekly", priority }));

  let shopRoutes: MetadataRoute.Sitemap = [];
  try {
    const data = await shopifyRequest<{products:{nodes:{handle:string;updatedAt?:string}[]}}>(
      `query SitemapProducts { products(first: 100, sortKey: TITLE) { nodes { handle updatedAt } } }`
    );
    shopRoutes = data.products.nodes.map(p => ({
      url: `${SITE_URL}/shop/${p.handle}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    // Keep the static sitemap available if Shopify is temporarily unreachable.
  }

  const categoryRoutes: MetadataRoute.Sitemap = categories.map(c => ({ url: `${SITE_URL}/categories/${c.slug}`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 }));
  const postRoutes: MetadataRoute.Sitemap = posts.map(p => ({ url: `${SITE_URL}/content/${p.slug}`, lastModified: new Date(p.date), changeFrequency: "monthly", priority: 0.6 }));
  return [...staticRoutes, ...shopRoutes, ...categoryRoutes, ...postRoutes];
}
