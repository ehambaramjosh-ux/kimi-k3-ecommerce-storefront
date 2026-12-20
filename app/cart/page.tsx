import type { Metadata } from "next";
import ShopifyCart from "@/components/pages/ShopifyCart";
export const metadata: Metadata = { title: "Shopping Bag", description: "Review your Canopy & Hearth selection and continue to secure Shopify checkout.", robots: { index: false, follow: false } };
export default function Page() { return <ShopifyCart />; }