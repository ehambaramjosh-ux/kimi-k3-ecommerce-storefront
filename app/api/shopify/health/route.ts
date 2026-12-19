import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;

  if (!domain || !token) {
    return NextResponse.json(
      { connected: false, error: "Shopify environment variables are not configured." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Shopify-Storefront-Private-Token": token,
      },
      body: JSON.stringify({
        query: `query StorefrontConnectionCheck {
          shop {
            name
          }
          products(first: 1) {
            nodes {
              id
              title
            }
          }
        }`,
      }),
      cache: "no-store",
    });

    const payload = await response.json();

    if (!response.ok || payload.errors?.length) {
      return NextResponse.json(
        { connected: false, error: "Shopify rejected the Storefront API request." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      connected: true,
      shop: payload.data?.shop?.name ?? null,
      productAccess: Array.isArray(payload.data?.products?.nodes),
    });
  } catch {
    return NextResponse.json(
      { connected: false, error: "Unable to reach Shopify Storefront API." },
      { status: 502 }
    );
  }
}
