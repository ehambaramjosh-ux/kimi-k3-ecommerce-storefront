import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { shopifyRequest } from "@/lib/shopify";
import ShopifyProductView from "@/components/pages/ShopifyProductView";

type Params = Promise<{ handle: string }>;
const QUERY = `query ProductByHandle($handle: String!) {
  product(handle: $handle) {
    id handle title descriptionHtml availableForSale totalInventory
    featuredImage { url altText }
    images(first: 10) { nodes { url altText } }
    variants(first: 50) { nodes { id title availableForSale quantityAvailable price { amount currencyCode } selectedOptions { name value } } }
  }
}`;

export async function generateMetadata({params}:{params:Params}):Promise<Metadata>{
 const {handle}=await params;
 try {
  const data=await shopifyRequest<{product:{title:string;descriptionHtml:string;featuredImage?:{url:string}|null}|null}>(QUERY,{handle});
  if(!data.product) return {title:"Product not found"};
  return {title:data.product.title,description:data.product.descriptionHtml.replace(/<[^>]*>/g," ").slice(0,155),alternates:{canonical:`/shop/${handle}`},openGraph:{title:data.product.title,images:data.product.featuredImage?[data.product.featuredImage.url]:[]}};
 } catch { return {title:"Canopy & Hearth"}; }
}

export default async function ShopifyProductPage({params}:{params:Params}){
 const {handle}=await params;
 let data;
 try { data=await shopifyRequest<{product:Record<string,unknown>|null}>(QUERY,{handle}); } catch { notFound(); }
 if(!data.product) notFound();
 return <ShopifyProductView product={data.product as never}/>;
}
