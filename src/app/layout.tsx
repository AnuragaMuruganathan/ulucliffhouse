import type { Metadata, Viewport } from "next";
import { Libre_Baskerville, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const display = Libre_Baskerville({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const text = Source_Sans_3({ subsets: ["latin"], variable: "--font-text", display: "swap" });

const description = "An iconic oceanfront destination in Uluwatu, Bali. All-day dining, fire-led cuisine, boutique suites, music, wellness and a clifftop pool club.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ulucliffhouse.com"),
  title: "Ulu Cliffhouse | Pool Club, Dining & Stays in Uluwatu",
  description,
  openGraph: { title: "Ulu Cliffhouse", description, images: ["/img/aerial.webp"], type: "website" },
};
export const viewport: Viewport = { themeColor: "#fbf8f2", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
