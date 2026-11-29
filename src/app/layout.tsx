import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Oswald } from "next/font/google";
import { themeBootScript } from "@/lib/theme";
import "./globals.css";

const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500", "700"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Harsh | Find your direction in tech",
  description:
    "Harsh helps students discover tech careers, check their real skill level, see their gaps and follow a personal roadmap with projects, progress tracking and interview practice.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a110e" },
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme is set by the boot script before React hydrates, hence the warning suppression
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={`${dm.variable} ${mono.variable} ${oswald.variable} antialiased`}>{children}</body>
    </html>
  );
}
