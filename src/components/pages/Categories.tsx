"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ProductCard";
import { CellIn } from "@/components/motion/motion";

type Product = { id:string; handle:string; title:string; productType:string; availableForSale:boolean; totalInventory:number; featuredImage?:{url:string;altText?:string|null}|null };
function slug(value:string){return value.toLowerCase().trim().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
export default function Categories(){
 const [products,setProducts]=useState<Product[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState(false);
 useEffect(()=>{let active=true;const load=()=>fetch("/api/shopify/products").then(r=>{if(!r.ok)throw new Error();return r.json();}).then(d=>{if(active){setProducts((d.products??[]).filter((p:Product)=>typeof p.totalInventory === "number" ? p.totalInventory > 0 : p.availableForSale));setError(false);}}).catch(()=>{if(active)setError(true);}).finally(()=>{if(active)setLoading(false);});void load();const timer=window.setInterval(()=>void load(),60000);return()=>{active=false;window.clearInterval(timer);};},[]);
 const groups=useMemo(()=>{const map=new Map<string,{name:string;slug:string;items:Product[]}>();for(const p of products){const name=p.productType?.trim();if(!name)continue;const key=slug(name);const group=map.get(key)??{name,slug:key,items:[]};group.items.push(p);map.set(key,group);}return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name));},[products]);
 return <div><PageHeader kicker="The collection" title="Browse by category." lede="Explore the categories represented by products currently available in our Shopify store."/><div className="container-x py-14">
 {loading&&<div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:6}).map((_,i)=><div key={i} className="aspect-[3/2] animate-pulse bg-muted"/>)}</div>}
 {error&&<p role="alert" className="py-12 text-center text-sm text-muted-foreground">Categories are temporarily unavailable. Please try again shortly.</p>}
 {!loading&&!error&&groups.length===0&&<p className="py-16 text-center text-sm text-muted-foreground">No products are currently available.</p>}
 {!loading&&!error&&<div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">{groups.map((g,i)=>{const image=g.items.find(p=>p.featuredImage?.url)?.featuredImage;return <div key={g.slug} className="bg-background transition-colors hover:bg-card"><CellIn index={i} className="h-full"><Link href={"/products?category="+encodeURIComponent(g.slug)} className="group block h-full"><div className="relative aspect-[3/2] overflow-hidden bg-muted">{image?.url?<img src={image.url} alt={image.altText||g.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"/>:<div className="flex h-full items-center justify-center text-xs text-muted-foreground">{g.name}</div>}<span className="absolute left-4 top-4 bg-background px-2.5 py-1 font-mono2 text-[10px] tracking-[0.15em] text-foreground">{String(i+1).padStart(2,"0")}</span></div><div className="flex items-start justify-between gap-4 p-6"><div><p className="font-display text-2xl font-normal">{g.name}</p><p className="mt-1.5 text-[13px] text-muted-foreground">{g.items.length} {g.items.length===1?"available product":"available products"}</p></div><ArrowUpRight className="mt-1.5 h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"/></div></Link></CellIn></div>;})}</div>}
 <p className="mt-8 text-xs text-muted-foreground">Categories and product counts update automatically from the live Shopify catalogue.</p>
 </div></div>;
}
