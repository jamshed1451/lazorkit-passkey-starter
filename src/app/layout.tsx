import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LazorkitProvider } from "@/contexts/LazorkitContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LazorKit Demo - Passkey & Gasless on Solana",
  description: "Experience the future of Solana with LazorKit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LazorkitProvider>
          {children}
        </LazorkitProvider>
      </body>
    </html>
  );
}
