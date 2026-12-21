import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { shopifyRequest } from "@/lib/shopify";
import ShopifyProductView from "@/components/pages/ShopifyProductView";

type Params = Promise<{ handle: string }>;
const QUERY = `query ProductByHandle($handle: String!, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  product(handle: $handle) {
    id handle title descriptionHtml availableForSale totalInventory
    featuredImage { url altText }
    images(first: 10) { nodes { url altText } }
    variants(first: 50) { nodes { id title availableForSale quantityAvailable price { amount currencyCode } selectedOptions { name value } } }
  }
}`;

export async function generateMetadata({params}:{params:Params}):Promise<Metadata>{
 const {handle}=await params;
 const requestHeaders = await headers();
 const requestedCountry = requestHeaders.get("x-vercel-ip-country")?.toUpperCase() ?? "GB";
 const countryCode = /^[A-Z]{2}$/.test(requestedCountry) ? requestedCountry : "GB";
 try {
  const data=await shopifyRequest<{product:{title:string;descriptionHtml:string;featuredImage?:{url:string}|null}|null}>(QUERY,{handle,countryCode});
  if(!data.product) return {title:"Product not found"};
  return {title:data.product.title,description:data.product.descriptionHtml.replace(/<[^>]*>/g," ").slice(0,155),alternates:{canonical:`/shop/${handle}`},openGraph:{title:data.product.title,images:data.product.featuredImage?[data.product.featuredImage.url]:[]}};
 } catch { return {title:"Canopy & Hearth"}; }
}

export default async function ShopifyProductPage({params}:{params:Params}){
 const {handle}=await params;
 const requestHeaders = await headers();
 const requestedCountry = requestHeaders.get("x-vercel-ip-country")?.toUpperCase() ?? "GB";
 const countryCode = /^[A-Z]{2}$/.test(requestedCountry) ? requestedCountry : "GB";
 let data;
 try { data=await shopifyRequest<{product:Record<string,unknown>|null}>(QUERY,{handle,countryCode}); } catch { notFound(); }
 if(!data.product) notFound();
 return <ShopifyProductView product={data.product as never}/>;
}
