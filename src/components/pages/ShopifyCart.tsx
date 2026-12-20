"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
type Line = { id: string; quantity: number; merchandise: { id: string; title: string; price: { amount: string; currencyCode: string }; product: { title: string; handle: string; featuredImage?: { url: string; altText?: string | null } | null } } };
type Cart = { id: string; checkoutUrl: string; totalQuantity: number; cost: { subtotalAmount: { amount: string; currencyCode: string } }; lines: { nodes: Line[] } };
const KEY = "canopy-hearth-shopify-cart";
function money(amount: string, currency: string) { return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(Number(amount)); }
export default function ShopifyCart() {
 const [cart, setCart] = useState<Cart | null>(null); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(""); const [error, setError] = useState("");
 const refresh = useCallback(async () => {
  const id = window.localStorage.getItem(KEY); if (!id) { setCart(null); setLoading(false); return; }
  try { const res = await fetch("/api/shopify/cart?cartId=" + encodeURIComponent(id), { cache: "no-store" }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Basket unavailable."); setCart(data.cart); if (!data.cart) window.localStorage.removeItem(KEY); }
  catch (e) { setError(e instanceof Error ? e.message : "Unable to load basket."); } finally { setLoading(false); }
 }, []);
 useEffect(() => { void refresh(); }, [refresh]);
 async function mutate(action: "update" | "remove", line: Line, quantity?: number) {
  if (!cart) return; setBusy(line.id); setError("");
  try { const res = await fetch("/api/shopify/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, cartId: cart.id, lineId: line.id, quantity }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Basket update failed."); setCart(data.cart); window.dispatchEvent(new Event("shopify-cart-updated")); }
  catch (e) { setError(e instanceof Error ? e.message : "Basket update failed."); } finally { setBusy(""); }
 }
 if (loading) return <main className="container-x py-24"><p className="label-mono">Loading your bag…</p></main>;
 if (!cart || cart.lines.nodes.length === 0) return <main className="container-x py-24 text-center"><ShoppingBag className="mx-auto h-8 w-8 text-muted-foreground"/><h1 className="mt-6 font-display text-4xl font-light">Your bag is empty.</h1><p className="mt-3 text-sm text-muted-foreground">Explore the collection and find something for your home.</p><Link href="/products" className="btn-solid-invert mx-auto mt-8 inline-flex">Explore the collection <ArrowRight className="h-4 w-4"/></Link></main>;
 return <main className="container-x py-14"><p className="label-mono">Your selection</p><h1 className="mt-3 font-display text-4xl font-light sm:text-5xl">Shopping bag.</h1>
  <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]"><section className="divide-y divide-border border-y border-border">
   {cart.lines.nodes.map(line => <article key={line.id} className="flex gap-5 py-6"><div className="h-28 w-28 shrink-0 overflow-hidden bg-muted sm:h-36 sm:w-36">{line.merchandise.product.featuredImage?.url && <img src={line.merchandise.product.featuredImage.url} alt={line.merchandise.product.featuredImage.altText || line.merchandise.product.title} className="h-full w-full object-cover"/>}</div>
    <div className="min-w-0 flex-1"><div className="flex justify-between gap-4"><div><Link href={"/shop/" + line.merchandise.product.handle} className="font-medium hover:underline">{line.merchandise.product.title}</Link><p className="mt-1 text-xs text-muted-foreground">{line.merchandise.title === "Default Title" ? "" : line.merchandise.title}</p><p className="mt-2 font-mono2 text-sm">{money(line.merchandise.price.amount, line.merchandise.price.currencyCode)}</p></div><p className="font-mono2 text-sm">{money(String(Number(line.merchandise.price.amount) * line.quantity), line.merchandise.price.currencyCode)}</p></div>
     <div className="mt-4 flex items-center justify-between"><div className="flex items-center border border-border"><button aria-label="Decrease quantity" disabled={busy===line.id || line.quantity<=1} onClick={()=>void mutate("update",line,line.quantity-1)} className="h-9 w-9 disabled:opacity-40"><Minus className="mx-auto h-3.5 w-3.5"/></button><span className="w-8 text-center font-mono2 text-sm">{line.quantity}</span><button aria-label="Increase quantity" disabled={busy===line.id || line.quantity>=10} onClick={()=>void mutate("update",line,line.quantity+1)} className="h-9 w-9 disabled:opacity-40"><Plus className="mx-auto h-3.5 w-3.5"/></button></div><button disabled={busy===line.id} onClick={()=>void mutate("remove",line)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive disabled:opacity-40"><Trash2 className="h-3.5 w-3.5"/> Remove</button></div>
    </div></article>)}
  </section><aside className="h-fit border border-border p-6 lg:sticky lg:top-28"><p className="label-mono">Order summary</p><div className="mt-6 flex justify-between border-b border-border pb-4 text-sm"><span className="text-muted-foreground">Subtotal</span><span className="font-mono2">{money(cart.cost.subtotalAmount.amount,cart.cost.subtotalAmount.currencyCode)}</span></div><p className="mt-4 text-xs leading-relaxed text-muted-foreground">Shipping, applicable taxes and any import charges are calculated by Shopify at checkout based on your delivery address.</p><a href={cart.checkoutUrl} className="btn-solid-invert mt-7 flex w-full items-center justify-center gap-2">Continue to secure checkout <ArrowRight className="h-4 w-4"/></a><Link href="/products" className="mt-4 block text-center text-xs text-muted-foreground hover:text-foreground">Continue shopping</Link></aside></div>
  {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}</main>;
}