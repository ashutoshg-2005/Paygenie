import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100vh] px-4 text-center relative">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ff2d78]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="relative z-10">
        <h1 className="text-8xl font-bold gradient-title mb-4 font-[family-name:var(--font-display)]">404</h1>
        <h2 className="text-2xl font-semibold mb-4 text-foreground">Oops, Wrong Portal! 🕳️</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          This page doesn&apos;t exist in this dimension. Let&apos;s get you
          back to your dashboard.
        </p>
        <Link href="/">
          <Button className="bg-gradient-to-r from-[#00e5ff] to-[#bf5af2] hover:opacity-90 text-[#0a0e1a] font-semibold">
            Teleport Home 🚀
          </Button>
        </Link>
      </div>
    </div>
  );
}