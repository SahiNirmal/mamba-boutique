import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/views/Shop";
export const metadata: Metadata = { title: "Shop" };
export default function Page() { return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 400 }} /></div>}><ShopView /></Suspense>; }
