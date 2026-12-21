import { NextResponse } from "next/server";
import { shopifyRequest } from "@/lib/shopify";
const F = `id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } lines(first: 50) { nodes { id quantity merchandise { ... on ProductVariant { id title availableForSale price { amount currencyCode } product { title handle featuredImage { url altText } } } } } }`;
const Q = `query GetCart($id: ID!) { cart(id: $id) { ${F} } }`;
const C = `mutation CreateCart($lines: [CartLineInput!]!, $countryCode: CountryCode!) { cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: $countryCode } }) { cart { ${F} } userErrors { message } } }`;
const A = `mutation AddLines($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${F} } userErrors { message } } }`;
const U = `mutation UpdateLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${F} } userErrors { message } } }`;
const R = `mutation RemoveLines($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${F} } userErrors { message } } }`;
const cartId = (v: unknown): v is string => typeof v === "string" && v.startsWith("gid://shopify/Cart/");
const variantId = (v: unknown): v is string => typeof v === "string" && v.startsWith("gid://shopify/ProductVariant/");
const lineId = (v: unknown): v is string => typeof v === "string" && v.startsWith("gid://shopify/CartLine/");
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function GET(request: Request) {
 const id = new URL(request.url).searchParams.get("cartId");
 if (!cartId(id)) return bad("A valid basket ID is required.");
 try { const data = await shopifyRequest<{cart: Record<string, unknown> | null}>(Q, { id }); return NextResponse.json({ cart: data.cart }); }
 catch { return bad("Your basket could not be loaded. Please try again.", 502); }
}
export async function POST(request: Request) {
 try {
  const b = await request.json();
  if (b.action === "add") {
   if (!variantId(b.variantId)) return bad("Choose a valid product option.");
   const quantity = Number(b.quantity ?? 1);
   if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return bad("Quantity must be between 1 and 10.");
   if (cartId(b.cartId)) {
    const before = await shopifyRequest<any>(Q, { id: b.cartId });
    const previousQuantity = before.cart?.totalQuantity ?? 0;
    const d = await shopifyRequest<any>(A, { cartId: b.cartId, lines: [{ merchandiseId: b.variantId, quantity }] });
    const r = d.cartLinesAdd;
    if (r.userErrors?.length) return bad(r.userErrors.map((e: any) => e.message).join("; "));
    if (!r.cart || r.cart.totalQuantity < previousQuantity + quantity) return bad("Shopify could not add this option. Check its availability for your delivery country and try another option.", 409);
    return NextResponse.json({ cart: r.cart });
   }
   const requestedCountry = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "GB";
   const countryCode = /^[A-Z]{2}$/.test(requestedCountry) ? requestedCountry : "GB";
   const d = await shopifyRequest<any>(C, { lines: [{ merchandiseId: b.variantId, quantity }], countryCode });
   const r = d.cartCreate; if (r.userErrors?.length || !r.cart) return bad(r.userErrors?.map((e: any) => e.message).join("; ") || "Unable to create basket.");
   return NextResponse.json({ cart: r.cart });
  }
  if (!cartId(b.cartId)) return bad("Your basket has expired. Please add the item again.");
  if (b.action === "update") {
   if (!lineId(b.lineId)) return bad("Invalid basket line."); const quantity = Number(b.quantity);
   if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return bad("Quantity must be between 1 and 10.");
   const d = await shopifyRequest<any>(U, { cartId: b.cartId, lines: [{ id: b.lineId, quantity }] }); const r = d.cartLinesUpdate;
   if (r.userErrors?.length) return bad(r.userErrors.map((e: any) => e.message).join("; ")); return NextResponse.json({ cart: r.cart });
  }
  if (b.action === "remove") {
   if (!lineId(b.lineId)) return bad("Invalid basket line."); const d = await shopifyRequest<any>(R, { cartId: b.cartId, lineIds: [b.lineId] }); const r = d.cartLinesRemove;
   if (r.userErrors?.length) return bad(r.userErrors.map((e: any) => e.message).join("; ")); return NextResponse.json({ cart: r.cart });
  }
  return bad("Unsupported basket action.");
 } catch { return bad("Shopify could not update your basket. Please try again.", 502); }
}