import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { products } from "@/data/products";
import { getBySlug } from "@/lib/catalogue";
import { ProductView } from "@/views/Product";

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const p = getBySlug((await params).slug); return { title: p?.title ?? "Product" }; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = getBySlug((await params).slug); if (!p) notFound();
  return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 600 }} /></div>}><ProductView id={p.id} /></Suspense>;
}
