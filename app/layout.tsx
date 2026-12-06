import type { Metadata, Viewport } from "next";
import "@fontsource/bowlby-one/400.css";
import "@fontsource/yellowtail/400.css";
import "@fontsource-variable/archivo/index.css";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://alp.zafgroup.se"),
  title: "The ALP Hideaway @ Ellery Beach House",
  description: "ALP House Party – lanseringen av ALP Pouches i Sverige. 7 januari 2027, Ellery Beach House, Lidingö.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "The ALP Hideaway @ Ellery Beach House",
    description: "You're invited to the ALP House Party · 7.1.2027",
    images: ["/img/og.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#14213d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body>{children}</body>
    </html>
  );
}
