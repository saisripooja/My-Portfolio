import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Preloader from "@/components/Preloader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pssp",
  description: "Portfolio website",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Opening animation */}
        <Preloader brandTop="Design —" brandBottom="folio" />
        {children}
      </body>
    </html>
  );
}
