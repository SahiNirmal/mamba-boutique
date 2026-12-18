import type { Metadata } from "next";
import { Suspense } from "react";
import { WishlistView } from "@/views/Wishlist";
export const metadata: Metadata = { title: "Wishlist" };
export default function Page() { return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 400 }} /></div>}><WishlistView /></Suspense>; }
