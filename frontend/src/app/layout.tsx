import type { Metadata, Viewport } from "next";
import { Anton, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Shell } from "@/components/Shell";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin", "latin-ext"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin", "latin-ext"] });
const mono = Space_Mono({ variable: "--font-spacemono", weight: ["400", "700"], subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Fan/Stage · Global Records",
  description: "Descoperă artiștii de mâine, promovează-i și câștigă experiențe Global Records.",
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${anton.variable} ${grotesk.variable} ${mono.variable} antialiased`}>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
