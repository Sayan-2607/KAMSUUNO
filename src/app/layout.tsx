import "./globals.css";
import { Hind } from "next/font/google";
import type { Metadata, Viewport } from "next";
const hind = Hind({ subsets: ["latin", "devanagari"], weight: ["400", "600", "700"] });
export const metadata: Metadata = { title: "KaamSuno", description: "Your work. Your wages. Your proof.", manifest: "/manifest.json", icons: { icon: "/icon.svg" } };
export const viewport: Viewport = { themeColor: "#0E2A47", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="hi"><body className={hind.className}>{children}</body></html>;
}
