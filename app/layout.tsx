import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import AnnouncementBar from "@/components/AnnouncementBar";
import CartDrawer from "@/components/CartDrawer";
import ProductStoreHydrator from "@/components/ProductStoreHydrator";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SHARK EDGE | Editorial Sportswear Runway",
  description:
    "Warm editorial studio 3D Outfit Carousel for Shark Edge Clothing. Built for performance.",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F2F0EB",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${oswald.variable} antialiased`}
    >
      <body className="min-h-[100dvh] bg-[#F2F0EB] text-[#111111] font-sans antialiased md:min-h-screen">
        <ProductStoreHydrator />
        <AnnouncementBar />
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
