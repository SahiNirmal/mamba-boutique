import type { Metadata } from "next";
import { Suspense } from "react";
import { CombosView } from "@/views/Combos";
export const metadata: Metadata = { title: "Combos" };
export default function Page() { return <Suspense fallback={<div className="wrap page-pad"><div className="skel" style={{ height: 400 }} /></div>}><CombosView /></Suspense>; }
