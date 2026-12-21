import Link from "next/link";
import { Heart } from "lucide-react";
import { PageHeader } from "@/components/ProductCard";

export default function Wishlist() {
  return (
    <div>
      <PageHeader kicker="Saved items" title="Wishlist is being updated." lede="The previous saved-items page was connected to a sample catalogue, so it has been paused while the live Shopify catalogue is integrated." />
      <div className="container-x py-14">
        <div className="max-w-xl border border-border p-8">
          <Heart className="h-5 w-5 text-primary" />
          <h2 className="mt-4 font-display text-2xl">Browse the current collection</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">You can view current products, prices and availability in the Shopify-connected shop.</p>
          <Link href="/products" className="btn-solid-invert mt-6 inline-flex">Shop products</Link>
        </div>
      </div>
    </div>
  );
}
