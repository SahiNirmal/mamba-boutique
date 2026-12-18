import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/views/Cart";
export const metadata: Metadata = { title: "Your bag" };
export default function Page() { return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 400 }} /></div>}><CartView /></Suspense>; }
