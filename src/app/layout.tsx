import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://care.arrahmahsulawesi.org"),
  title: {
    default: "Ar-Rahmah Care — Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan",
    template: "%s | Ar-Rahmah Care",
  },
  description:
    "Platform donasi dan kepedulian sosial di bawah naungan Yayasan Ar-Rahmah Sulawesi (Makassar). Menghadirkan kebermanfaatan melalui program sosial, pendidikan, keagamaan, dan kemanusiaan.",
  icons: {
    icon: "/brand/ar-rahmah-care.jpg",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Ar-Rahmah Care",
    title: "Ar-Rahmah Care — Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan",
    description:
      "Platform kepedulian sosial, pendidikan, keagamaan, dan kemanusiaan Yayasan Ar-Rahmah Sulawesi (Makassar).",
    images: [
      {
        url: "/brand/og-thumbnail.jpg",
        width: 1200,
        height: 630,
        alt: "Ar-Rahmah Care — Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ar-Rahmah Care — Menggerakkan Kebaikan, Menghadirkan Kebermanfaatan",
    description:
      "Platform kepedulian sosial, pendidikan, keagamaan, dan kemanusiaan Yayasan Ar-Rahmah Sulawesi (Makassar).",
    images: ["/brand/og-thumbnail.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-white text-text-primary antialiased selection:bg-brand-sky-soft selection:text-brand-sky-deep">
        {children}
      </body>
    </html>
  );
}
