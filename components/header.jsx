import React from "react";
import { Button } from "./ui/button";
import { PenBox, LayoutDashboard, BookOpen, LineChart, PiggyBank, Sparkles } from "lucide-react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { checkUser } from "@/lib/checkUser";


const Header = async () => {
  await checkUser();

  return (
    <header className="fixed top-0 w-full glass z-50">
      <nav className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex-shrink-0 flex items-center gap-2">
          <div className="text-2xl font-bold font-[family-name:var(--font-display)] gradient-title tracking-tight">
            Fortified
          </div>
          <span className="text-[10px] bg-[#00e5ff]/10 text-[#00e5ff] px-1.5 py-0.5 rounded-full font-semibold hidden sm:inline">
            BETA
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-1">
          <SignedOut>
            <a href="#features" className="text-muted-foreground hover:text-[#00e5ff] transition-colors px-3 py-2 rounded-lg hover:bg-white/5 text-sm font-medium">
              Features
            </a>
            <a href="#testimonials" className="text-muted-foreground hover:text-[#00e5ff] transition-colors px-3 py-2 rounded-lg hover:bg-white/5 text-sm font-medium">
              Testimonials
            </a>
          </SignedOut>
          <SignedIn>
            <Link href="/budgets" className="text-muted-foreground hover:text-[#00ff88] transition-colors flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5">
              <PiggyBank size={16} />
              Budgets
            </Link>
            <Link href="/learn" className="text-muted-foreground hover:text-[#ffb800] transition-colors flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5">
              <BookOpen size={16} />
              Learn
            </Link>
            <Link href="/investments" className="text-muted-foreground hover:text-[#bf5af2] transition-colors flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg hover:bg-white/5">
              <LineChart size={16} />
              Invest
            </Link>
          </SignedIn>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <SignedIn>
            <Link href="/dashboard">
              <Button variant="outline" className="border-white/10 hover:border-[#00e5ff]/30 hover:bg-[#00e5ff]/5 text-foreground gap-2">
                <LayoutDashboard size={16} />
                <span className="hidden md:inline">Dashboard</span>
              </Button>
            </Link>
            <a href="/transaction/create">
              <Button className="bg-gradient-to-r from-[#00e5ff] to-[#bf5af2] hover:opacity-90 text-[#0a0e1a] font-semibold gap-2">
                <PenBox size={16} />
                <span className="hidden md:inline">Add Transaction</span>
              </Button>
            </a>
          </SignedIn>
          <SignedOut>
            <SignInButton forceRedirectUrl="/dashboard">
              <Button className="bg-gradient-to-r from-[#00e5ff] to-[#bf5af2] hover:opacity-90 text-[#0a0e1a] font-semibold">
                Get Started 🚀
              </Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9 ring-2 ring-[#00e5ff]/30",
                },
              }}
            />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
};

export default Header;