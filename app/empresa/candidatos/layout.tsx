import { Inter, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

const heading = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-talented-grotesk",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-talented-inter",
  display: "swap",
});

export default function CandidatosLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${heading.variable} ${body.variable} min-h-full bg-[#F7F6FC] text-[#12122B] antialiased`}
      style={{ fontFamily: "var(--font-talented-inter), Inter, sans-serif" }}
    >
      {children}
    </div>
  );
}
