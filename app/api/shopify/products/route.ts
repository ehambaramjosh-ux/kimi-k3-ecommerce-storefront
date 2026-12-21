import { NextResponse } from "next/server";
import { shopifyRequest } from "@/lib/shopify";

export const dynamic = "force-dynamic";

const PRODUCTS_QUERY = `query StorefrontProducts($first: Int!, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  products(first: $first, sortKey: TITLE) {
    nodes {
      id
      handle
      title
      productType
      description
      availableForSale
      totalInventory
      featuredImage {
        url
        altText
        width
        height
      }
      images(first: 10) {
        nodes {
          url
          altText
          width
          height
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }
      variants(first: 50) {
        nodes {
          id
          title
          availableForSale
          quantityAvailable
          price {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
          image {
            url
            altText
          }
        }
      }
    }
  }
}`;

export async function GET(request: Request) {
  try {
    const requestedCountry = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "GB";
    const countryCode = /^[A-Z]{2}$/.test(requestedCountry) ? requestedCountry : "GB";
    const data = await shopifyRequest<{
      products: { nodes: Array<Record<string, unknown>> };
    }>(PRODUCTS_QUERY, { first: 50, countryCode });

    return NextResponse.json(
      { products: data.products.nodes },
      { headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("Shopify catalogue request failed:", error);
    return NextResponse.json(
      { error: "Unable to load the Shopify catalogue." },
      { status: 502 }
    );
  }
}
