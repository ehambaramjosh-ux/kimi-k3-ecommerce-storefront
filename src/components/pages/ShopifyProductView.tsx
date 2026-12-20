"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";

type Variant={id:string;title:string;availableForSale:boolean;price:{amount:string;currencyCode:string};selectedOptions:{name:string;value:string}[]};
type Product={id:string;handle:string;title:string;descriptionHtml:string;availableForSale:boolean;featuredImage?:{url:string;altText?:string|null}|null;images:{nodes:{url:string;altText?:string|null}[]};variants:{nodes:Variant[]}};

function money(amount:string,currency:string){return new Intl.NumberFormat("en-GB",{style:"currency",currency}).format(Number(amount));}
export default function ShopifyProductView({product}:{product:Product}){
 const variants=product.variants.nodes;
 const [variantId,setVariantId]=useState(variants[0]?.id??"");
 const [qty,setQty]=useState(1);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const variant=variants.find(v=>v.id===variantId)??variants[0];
 const images=product.images.nodes.length?product.images.nodes:(product.featuredImage?[product.featuredImage]:[]);
 async function checkout(){
  if(!variant||!variant.availableForSale)return;
  setBusy(true);setError("");
  try{
   const res=await fetch("/api/shopify/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({variantId:variant.id,quantity:qty})});
   const data=await res.json();
   if(!res.ok||!data.checkoutUrl)throw new Error(data.error||"Checkout could not be started.");
   window.location.assign(data.checkoutUrl);
  }catch(e){setError(e instanceof Error?e.message:"Something went wrong.");setBusy(false);}
 }
 return <main className="container-x py-10">
  <Link href="/products" className="mb-8 inline-flex items-center gap-2 font-mono2 text-[11px] uppercase tracking-wider text-muted-foreground"><ArrowLeft className="h-3 w-3"/> Back to collection</Link>
  <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
   <div className="grid grid-cols-2 gap-3">{images.map((img,i)=><div key={img.url+i} className={`overflow-hidden bg-muted ${i===0?"col-span-2":""}`}><img src={img.url} alt={img.altText||product.title} className="h-full max-h-[720px] w-full object-cover"/></div>)}</div>
   <section className="lg:sticky lg:top-28 lg:self-start">
    <p className="label-mono">Canopy & Hearth · Homeware</p>
    <h1 className="mt-3 font-display text-4xl font-light leading-tight sm:text-5xl">{product.title}</h1>
    {variant&&<p className="mt-5 font-mono2 text-2xl">{money(variant.price.amount,variant.price.currencyCode)}</p>}
    <div className="prose prose-sm mt-7 max-w-none text-foreground/85" dangerouslySetInnerHTML={{__html:product.descriptionHtml}}/>
    {variants.length>1&&<label className="mt-8 block"><span className="label-mono mb-2 block">Choose an option</span><select value={variantId} onChange={e=>setVariantId(e.target.value)} className="input-plain">{variants.map(v=><option key={v.id} value={v.id} disabled={!v.availableForSale}>{v.title}{v.availableForSale?"":" — unavailable"}</option>)}</select></label>}
    <div className="mt-6 flex gap-3">
     <div className="flex items-center border border-border"><button onClick={()=>setQty(q=>Math.max(1,q-1))} className="h-12 w-11" aria-label="Decrease quantity"><Minus className="mx-auto h-4 w-4"/></button><span className="w-8 text-center font-mono2">{qty}</span><button onClick={()=>setQty(q=>Math.min(10,q+1))} className="h-12 w-11" aria-label="Increase quantity"><Plus className="mx-auto h-4 w-4"/></button></div>
     <button disabled={!variant?.availableForSale||busy} onClick={checkout} className="btn-solid-invert flex flex-1 items-center justify-center gap-2 disabled:opacity-50">{busy?"Opening checkout":<><ShoppingBag className="h-4 w-4"/> Buy now</>}</button>
    </div>
    {!product.availableForSale&&<p className="mt-3 text-sm text-muted-foreground">This product is currently unavailable.</p>}
    {error&&<p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Prices and available options are provided by our Shopify store. Delivery options and any applicable taxes are confirmed at checkout.</p>
   </section>
  </div>
 </main>;
}
