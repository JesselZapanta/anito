import type { Metadata, Viewport } from "next";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource/cinzel/latin-700.css";
import "@fontsource/cinzel/latin-800.css";
import "@fontsource/cinzel/latin-900.css";
import "@fontsource/outfit/latin-300.css";
import "@fontsource/outfit/latin-400.css";
import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/outfit/latin-700.css";
import "@fontsource/outfit/latin-800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "ANITO: Gabi ng Aswang — Filipino Folklore Horde Survival",
  description:
    "Isa kang babaylan. Isang gabi. Libu-libong nilalang ng dilim ang gising. Labanan ang mga aswang, tikbalang, at si Kapre sa larong ito na inspirasyon ng alamat ng Pilipinas.",
  applicationName: "ANITO: Gabi ng Aswang",
  keywords: [
    "ANITO",
    "Filipino game",
    "folklore",
    "aswang",
    "survivors",
    "browser game",
    "Pinoy game",
  ],
  openGraph: {
    title: "ANITO: Gabi ng Aswang",
    description:
      "Filipino folklore horde-survival roguelite. Sandatahan ang iyong anting-anting at labanan si Kapre bago sumapit ang liwayway.",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ANITO",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#04100d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fil" className="h-full">
      <body className="min-h-full bg-[#04100d] font-sans text-[#f4ead2] antialiased">
        {children}
      </body>
    </html>
  );
}
