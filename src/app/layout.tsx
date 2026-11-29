import type { Metadata } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono, Oswald } from "next/font/google";
import "./globals.css";

const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz", "SOFT"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Disha | Find your direction in tech",
  description:
    "Disha helps students discover tech careers, check their real skill level, see their gaps and follow a personal roadmap with projects, progress tracking and interview practice.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${dm.variable} ${fraunces.variable} ${mono.variable} ${oswald.variable} antialiased`}>{children}</body>
    </html>
  );
}
