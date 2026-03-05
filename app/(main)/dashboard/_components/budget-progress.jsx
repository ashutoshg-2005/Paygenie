"use client";

import Link from "next/link";
import { Settings } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function BudgetProgress({ initialBudget, currentExpenses }) {
  const percentUsed = initialBudget?.amount
    ? (currentExpenses / initialBudget.amount) * 100
    : 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex-1">
          <CardTitle className="text-sm font-medium">
            Total Monthly Budget
          </CardTitle>
          <div className="flex items-center gap-2 mt-1">
            <CardDescription>
              {initialBudget?.amount
                ? `₹${currentExpenses.toFixed(2)} of ₹${initialBudget.amount.toFixed(2)} spent`
                : "No budget set"}
            </CardDescription>
          </div>
        </div>
        <Link href="/budgets">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Manage Budgets"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {initialBudget?.amount > 0 && (
          <div className="space-y-2">
            <Progress
              value={percentUsed}
              className={`${
                percentUsed >= 90
                  ? "[&>div]:bg-[#ff2d78]"
                  : percentUsed >= 75
                    ? "[&>div]:bg-[#ffb800]"
                    : "[&>div]:bg-[#00ff88]"
              }`}
            />
            <p className="text-xs text-muted-foreground text-right">
              {percentUsed.toFixed(1)}% used
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}