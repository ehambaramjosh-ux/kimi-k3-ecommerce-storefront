"use client";

import Link from "next/link";
import { ArrowLeft, Mail, Package, RotateCcw } from "lucide-react";

const contactEmail = "ehambaram.josh@gmail.com";

export default function Returns() {
  return (
    <div>
      <div className="border-b border-border">
        <div className="container-x py-12 sm:py-16">
          <Link href="/support" className="inline-flex items-center gap-1.5 font-mono2 text-[11px] uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Help centre
          </Link>
          <h1 className="mt-4 font-display text-4xl font-light tracking-tight sm:text-5xl">Returns &amp; order issues.</h1>
          <p className="mt-4 max-w-xl text-[15px] text-muted-foreground">
            Need to discuss a return, a damaged item or an order issue? Contact us with your Shopify order number and we’ll reply with the next steps.
          </p>
        </div>
      </div>
      <div className="container-x grid gap-8 py-14 lg:grid-cols-2">
        <section className="border border-border p-8">
          <Package className="h-5 w-5 text-primary" />
          <h2 className="mt-4 font-display text-2xl">Before you contact us</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Include the email address used at checkout, your order number and a short description of the issue. For damage or an incorrect item, include clear photographs if possible.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We’ll confirm the applicable return options and any required steps for your order. Please wait for our instructions before sending an item back.
          </p>
        </section>
        <section className="border border-border p-8">
          <RotateCcw className="h-5 w-5 text-primary" />
          <h2 className="mt-4 font-display text-2xl">Contact Canopy &amp; Hearth</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Email us directly and include your order details so we can help.</p>
          <a href={`mailto:${contactEmail}?subject=Canopy%20%26%20Hearth%20-%20Return%20or%20order%20enquiry`} className="btn-solid-invert mt-6 inline-flex items-center gap-2">
            <Mail className="h-4 w-4" /> Email about a return
          </a>
          <p className="mt-4 text-xs text-muted-foreground">{contactEmail}</p>
        </section>
      </div>
    </div>
  );
}
