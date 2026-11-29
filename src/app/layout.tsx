import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const barlowDisplay = Barlow_Semi_Condensed({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "WorldTour AR — 16 World Landmarks in Interactive 3D & WebAR",
  description:
    "Scan 16 illustrated landmark markers in live WebAR, inspect custom 3D architectural miniatures, answer trivia challenges, and collect country passport stamps.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png" }],
  },
  openGraph: {
    title: "WorldTour AR — Scan. Explore. Discover the World.",
    description:
      "Interactive WebAR & 3D World Landmarks Explorer with 16 collectible country passport stamps, trivia challenges, and Global Explorer Certificate.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#EE4D2D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${barlowDisplay.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
