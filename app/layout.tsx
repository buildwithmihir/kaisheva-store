import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/cormorant-garamond";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "KaiSHEVA — Where Ayurveda Meets Science",
    template: "%s · KaiSHEVA",
  },
  description:
    "KaiSHEVA luxury skincare: Moon Glow Cream, Sunscreen, Triphal Powder Face Wash and Under Eye Roll On.",
  openGraph: {
    title: "KaiSHEVA",
    description: "Where Ayurveda meets science.",
    images: ["/products/collection.png"],
    type: "website",
  },
};
export const viewport: Viewport = {
  themeColor: "#d3c4aa",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ivory focus:p-3"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
