import type { Metadata, Viewport } from "next";
import "@fontsource/montserrat/500.css"; import "@fontsource/montserrat/600.css"; import "@fontsource/montserrat/700.css"; import "@fontsource/montserrat/800.css";
import "@fontsource/inter/400.css"; import "@fontsource/inter/500.css"; import "@fontsource/inter/600.css";
import "@fontsource/bebas-neue/400.css"; import "@fontsource/playfair-display/400.css"; import "@fontsource/playfair-display/500.css"; import "@fontsource/playfair-display/400-italic.css";
import "./globals.css";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: { default: "Mamba Boutique | Men’s and kids’ clothing, Thane East and Mulund West", template: "%s | Mamba Boutique" }, description: "Client preview of the Mamba Boutique online store. Sample data only." };
export const viewport: Viewport = { themeColor: "#111111", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body><Shell>{children}</Shell></body></html>;
}
