import { Space_Grotesk, DM_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "Fortified — Level Up Your Money Game 🚀",
  description: "The teen-friendly finance app that makes money management feel like a game.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body className={`${spaceGrotesk.variable} ${dmSans.variable} font-[family-name:var(--font-body)]`}>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Toaster richColors theme="dark" />
          <footer className="border-t border-white/5 py-10">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold font-[family-name:var(--font-display)] gradient-title">Fortified</span>
                  <span className="text-xs bg-[#00e5ff]/10 text-[#00e5ff] px-2 py-0.5 rounded-full font-medium">BETA</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  © 2025 Fortified. Built for the next generation of money masters. 💰
                </p>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="hover:text-[#00e5ff] transition-colors cursor-pointer">Privacy</span>
                  <span className="hover:text-[#00e5ff] transition-colors cursor-pointer">Terms</span>
                  <span className="hover:text-[#ff2d78] transition-colors cursor-pointer">Support</span>
                </div>
              </div>
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
