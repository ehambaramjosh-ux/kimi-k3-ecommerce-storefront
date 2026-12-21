import { NextResponse } from "next/server";
import { shopifyRequest } from "@/lib/shopify";

const MUTATION = `mutation CreateCart($lines: [CartLineInput!]!) {
  cartCreate(input: { lines: $lines }) {
    cart { checkoutUrl }
    userErrors { field message }
  }
}`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const variantId = typeof body.variantId === "string" ? body.variantId : "";
    const quantity = Number(body.quantity);
    if (!variantId.startsWith("gid://shopify/ProductVariant/") || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return NextResponse.json({ error: "Invalid product option or quantity." }, { status: 400 });
    }
    const requestedCountry = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "GB";
    const countryCode = /^[A-Z]{2}$/.test(requestedCountry) ? requestedCountry : "GB";
    const data = await shopifyRequest<{
      cartCreate: { cart: { checkoutUrl: string; totalQuantity: number } | null; userErrors: Array<{ message: string }> };
    }>(MUTATION, { lines: [{ merchandiseId: variantId, quantity }], countryCode });
    if (data.cartCreate.userErrors.length || !data.cartCreate.cart?.checkoutUrl) {
      return NextResponse.json({ error: data.cartCreate.userErrors.map(e => e.message).join("; ") || "Unable to create checkout." }, { status: 400 });
    }
    if (data.cartCreate.cart.totalQuantity < quantity) return NextResponse.json({ error: "This option is not currently available for your delivery country. Please choose another option or contact us." }, { status: 409 });
    return NextResponse.json({ checkoutUrl: data.cartCreate.cart.checkoutUrl });
  } catch {
    return NextResponse.json({ error: "Unable to connect to Shopify checkout. Please try again." }, { status: 502 });
  }
}
