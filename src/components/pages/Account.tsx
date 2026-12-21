import Link from "next/link";
import { User } from "lucide-react";
import { PageHeader } from "@/components/ProductCard";

export default function Account() {
  return (
    <div>
      <PageHeader kicker="Customer account" title="Account access is not connected yet." lede="Customer sign-in, order history and saved addresses are not currently linked to Shopify." />
      <div className="container-x py-14">
        <div className="max-w-xl border border-border p-8">
          <User className="h-5 w-5 text-primary" />
          <h2 className="mt-4 font-display text-2xl">Need help with an order?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Use the order confirmation email from Shopify, or contact us with your order number and the email address used at checkout.
          </p>
          <Link href="/support/contact" className="btn-solid-invert mt-6 inline-flex">Contact support</Link>
        </div>
      </div>
    </div>
  );
}
