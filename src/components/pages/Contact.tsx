"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Mail } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowDoodle, Squiggle } from "@/components/Ornaments";

const topics = ["An existing order", "Product advice", "Returns & exchanges", "Press & wholesale", "Something else"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: "", order: "", message: "" });
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email.includes("@") || !form.topic || form.message.length < 10) {
      toast.error("Please complete all required fields", { description: "Message needs at least 10 characters." });
      return;
    }
    const subject = encodeURIComponent("Canopy & Hearth - " + form.topic);
    const body = encodeURIComponent("Name: " + form.name + "\nEmail: " + form.email + "\nOrder number: " + (form.order || "Not provided") + "\n\n" + form.message);
    window.location.href = "mailto:ehambaram.josh@gmail.com?subject=" + subject + "&body=" + body;
    setSent(true);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <div className="border-b border-border">
        <div className="container-x py-12 sm:py-16">
          <Link href="/support" className="inline-flex items-center gap-1.5 font-mono2 text-[11px] uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Help centre
          </Link>
          <h1 className="mt-4 font-display text-4xl font-light tracking-tight sm:text-5xl">
            <span className="relative inline-block">
              Write to the studio.
              <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-2/3 text-primary/70" delay={0.4} />
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] text-muted-foreground">
            For order questions, product advice or another enquiry, send us a message by email.
          </p>
        </div>
      </div>

      <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        {sent ? (
          <div className="flex flex-col items-start border border-border bg-card p-10">
            <span className="flex h-12 w-12 items-center justify-center border border-foreground">
              <Check className="h-5 w-5" />
            </span>
            <h2 className="mt-6 font-display text-3xl font-light">Message received.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Thank you, {form.name.split(" ")[0]}. Your email application should open with your message addressed to us. Send it to complete your enquiry. We can reply at{" "}
              <span className="text-foreground">{form.email}</span> within one business day.
              
            </p>
            <Link href="/products" className="btn-outline-invert mt-8">Continue browsing</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-2 block">Name *</label>
                <input className="input-plain" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </div>
              <div>
                <label className="label-mono mb-2 block">Email *</label>
                <input className="input-plain" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-2 block">Topic *</label>
                <Select value={form.topic} onValueChange={(v) => setForm({ ...form, topic: v })}>
                  <SelectTrigger className="w-full rounded-none border-border bg-transparent">
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    {topics.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="label-mono mb-2 block">Order number (optional)</label>
                <input className="input-plain font-mono2" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} placeholder="AUR-0000" />
              </div>
            </div>
            <div>
              <label className="label-mono mb-2 block">Message *</label>
              <textarea
                rows={7}
                className="input-plain"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us everything — the more detail, the better the answer."
              />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button type="submit" className="btn-solid-invert">Send message</button>
              <div aria-hidden className="flex items-center gap-1 text-muted-foreground">
                <ArrowDoodle className="h-8 w-9 -scale-x-100" />
                <span className="rotate-3 font-mono2 text-[10px] uppercase tracking-[0.15em]">we read everything</span>
              </div>
            </div>
            <p className="font-mono2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Your message is prepared in your email application and is only sent when you choose to send it.
            </p>
          </form>
        )}

        <aside className="border border-border bg-background p-6 lg:self-start">
          <Mail className="h-4 w-4 text-primary" />
          <p className="label-mono mt-3">Email</p>
          <a href="mailto:ehambaram.josh@gmail.com" className="mt-2 block text-sm font-medium underline underline-offset-4">ehambaram.josh@gmail.com</a>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">For order enquiries, include your Shopify order number and the email address used at checkout.</p>
        </aside>
      </div>
    </div>
  );
}
