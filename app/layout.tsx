import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const displayFont = localFont({
  src: "./fonts/cormorant-garamond-latin.woff2",
  variable: "--font-display",
  weight: "300 700",
});

const sansFont = localFont({
  src: "./fonts/montserrat-latin.woff2",
  variable: "--font-sans",
  weight: "100 900",
});

const scriptFont = localFont({
  src: "./fonts/italianno-latin.woff2",
  variable: "--font-script",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Diana & Erick | 9–11 de abril de 2027",
  description: "Confirma tu asistencia a la boda de Diana y Erick.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Diana & Erick | 9–11 de abril de 2027",
    description: "Confirma tu asistencia a la boda de Diana y Erick.",
    locale: "es_BO",
    type: "website",
  },
  icons: {
    icon: {
      url: "/images/footer-gallery-cutout.png",
      type: "image/png",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${displayFont.variable} ${sansFont.variable} ${scriptFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
