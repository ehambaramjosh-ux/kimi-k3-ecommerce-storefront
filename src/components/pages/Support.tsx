import Link from "next/link";
import { ArrowUpRight, Mail, Package, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/ProductCard";

const contactEmail = "ehambaram.josh@gmail.com";

const tiles = [
  { to: "/support/faq", icon: Package, title: "Frequently asked questions", body: "Find general information about browsing, ordering and using the store." },
  { to: "/support/contact", icon: Mail, title: "Contact us", body: "Email Canopy & Hearth about an order, a product or another enquiry." },
  { to: "/support/returns", icon: RotateCcw, title: "Returns & order issues", body: "Contact us before sending an item back so we can confirm the correct next steps." },
];

export default function Support() {
  return (
    <div>
      <PageHeader kicker="Support" title="How can we help?" lede="For questions about a product, an order or a return, contact Canopy & Hearth directly." />
      <div className="container-x py-14">
        <div className="grid gap-px border border-border bg-border md:grid-cols-3">
          {tiles.map((t) => (
            <Link key={t.to} href={t.to} className="group bg-background p-8 transition-colors duration-300 hover:bg-card">
              <t.icon className="h-6 w-6 text-primary" strokeWidth={1.5} />
              <p className="mt-5 flex items-center gap-2 font-display text-2xl font-normal">
                {t.title}
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{t.body}</p>
            </Link>
          ))}
        </div>
        <div className="mt-12 border border-border p-8">
          <p className="label-mono">Email support</p>
          <h2 className="mt-3 font-display text-3xl font-light">We’re here to help.</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
            When you contact us about an order, include the order number and the email address used at checkout.
          </p>
          <a href={`mailto:${contactEmail}?subject=Canopy%20%26%20Hearth%20support%20enquiry`} className="btn-solid-invert mt-6 inline-flex items-center gap-2">
            <Mail className="h-4 w-4" /> {contactEmail}
          </a>
        </div>
      </div>
    </div>
  );
}
