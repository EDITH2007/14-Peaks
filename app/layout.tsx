import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/ui/CustomCursor";
import LoadingScreen from "@/components/ui/LoadingScreen";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0F1A",
};

export const metadata: Metadata = {
  title: "Summit Atlas — Interactive World's Highest Peaks Experience",
  description: "An editorial portfolio showcase of the Earth's fourteen independent mountain summits exceeding 8,000 meters. Explore heights, historical timelines, and interactive 3D terrain.",
  keywords: ["mountain climbing", "8000ers", "Mount Everest", "K2", "mountaineering history", "Karakoram", "Himalayas"],
  openGraph: {
    title: "Summit Atlas — Interactive World's Highest Peaks Experience",
    description: "An editorial portfolio showcase of the Earth's fourteen independent mountain summits exceeding 8,000 meters.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebasNeue.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-night-sky text-ice selection:bg-alpenglow-rose/30">
        {/* Cinematic overlays */}
        <div className="film-grain" />
        <div className="vignette-overlay" />

        {/* Loading Screen */}
        <LoadingScreen />

        {/* Global Navbar */}
        <Navbar />

        {/* Page Content */}
        <main className="min-h-screen relative z-10 overflow-x-clip">
          {children}
        </main>

        {/* Global Footer */}
        <Footer />

        {/* Custom pointer cursor (Desktop-only) */}
        <CustomCursor />
      </body>
    </html>
  );
}
