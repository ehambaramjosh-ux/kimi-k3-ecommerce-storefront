"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ProductCard";

type ShopifyImage = { url: string; altText?: string | null };
type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  availableForSale: boolean;
  totalInventory: number;
  featuredImage?: ShopifyImage | null;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string }; maxVariantPrice: { amount: string; currencyCode: string } };
};

function money(amount: string, currency: string) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(Number(amount));
}

export default function Products() {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get("category");if(value)setCategory(value);},[]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load=()=>fetch("/api/shopify/products").then((r)=>{if(!r.ok)throw new Error("Catalogue unavailable");return r.json();}).then((data)=>{if(active){setProducts((data.products??[]).filter((p:ShopifyProduct)=>typeof p.totalInventory === "number" ? p.totalInventory > 0 : p.availableForSale));setError(false);}}).catch(()=>{if(active)setError(true);}).finally(()=>{if(active)setLoading(false);});
    void load();const timer=window.setInterval(()=>void load(),60000);
    return()=>{active=false;window.clearInterval(timer);};
  }, []);

  const filtered = useMemo(() => products.filter((p) =>
    (p.title + " " + p.description).toLowerCase().includes(query.toLowerCase()) && (!category || p.productType.toLowerCase().trim().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")===category)
  ), [products, query, category]);

  return (
    <div>
      <PageHeader kicker="The collection" title="Considered pieces for the home." lede="Explore the Canopy & Hearth collection, selected for everyday living." />
      <div className="container-x py-10">
        <div className="mb-8 flex items-center gap-3 border-b border-border pb-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the collection…" aria-label="Search products" className="w-full bg-transparent text-sm outline-none" />
          <span className="shrink-0 font-mono2 text-[10px] text-muted-foreground">{loading ? "Loading" : filtered.length + " products"}</span>
        </div>
        {error && <p role="alert" className="py-12 text-center text-sm text-muted-foreground">The collection is temporarily unavailable. Please try again shortly.</p>}
        {loading && <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:6}).map((_,i)=><div key={i} className="aspect-[4/5] animate-pulse bg-muted" />)}</div>}
        {!loading && !error && filtered.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">No products match your search.</p>}
        {!loading && !error && <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <article key={p.id} className="group">
            <Link href={`/shop/${p.handle}`} className="block">
              <div className="aspect-[4/5] overflow-hidden bg-muted">
                {p.featuredImage?.url ? <img src={p.featuredImage.url} alt={p.featuredImage.altText || p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-xs text-muted-foreground">Image coming soon</div>}
              </div>
              <h2 className="mt-4 text-sm font-medium">{p.title}</h2>
              <p className="mt-1 font-mono2 text-sm">{money(p.priceRange.minVariantPrice.amount,p.priceRange.minVariantPrice.currencyCode)}{p.priceRange.minVariantPrice.amount !== p.priceRange.maxVariantPrice.amount ? ` – ${money(p.priceRange.maxVariantPrice.amount,p.priceRange.maxVariantPrice.currencyCode)}` : ""}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{p.description}</p>
              <p className="mt-3 font-mono2 text-[10px] uppercase tracking-[0.16em]">{p.availableForSale ? "View product" : "Currently unavailable"}</p>
            </Link>
          </article>)}
        </div>}
      </div>
    </div>
  );
}
