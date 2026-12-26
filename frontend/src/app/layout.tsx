import type { Metadata } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-inter",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-roboto-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NUSANTARA — AI-Powered Agricultural Supply Chain",
  description:
    "Platform berbasis AI yang menghubungkan petani, mitra niaga, dan pembeli dalam satu ekosistem rantai pasok hortikultura secara transparan dan efisien.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${robotoMono.variable}`}>
      <body className="antialiased bg-white text-black">{children}</body>
    </html>
  );
}
