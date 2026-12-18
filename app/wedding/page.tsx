import type { Metadata } from "next";
import { Suspense } from "react";
import { WeddingView } from "@/views/Wedding";
export const metadata: Metadata = { title: "The Wedding Edit" };
export default function Page() { return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 400 }} /></div>}><WeddingView /></Suspense>; }
