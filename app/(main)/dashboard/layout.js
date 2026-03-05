import DashboardPage from "./page";
import { BarLoader } from "react-spinners";
import { Suspense } from "react";

export default function Layout() {
  return (
    <div className="px-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight gradient-title font-[family-name:var(--font-display)]">
          Dashboard 🎮
        </h1>
      </div>
      <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="#00e5ff" />}
      >
        <DashboardPage />
      </Suspense>
    </div>
  );
}