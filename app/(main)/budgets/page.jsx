"use client";

import { useState, useMemo, useEffect } from "react";
import { format, subMonths, addMonths, startOfMonth } from "date-fns";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Target,
  TrendingUp,
  TrendingDown,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  PieChart as PieChartIcon,
  BarChart3,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { defaultCategories } from "@/data/categories";
import useFetch from "@/hooks/use-fetch";
import { getBudgetData, updateCategoryBudget } from "@/actions/budget";
import { toast } from "sonner";
import { ClipLoader } from "react-spinners"; // Just in case, if not available we can use custom css spinner but let's assume it works or use standard tailwind spinner

const CHART_COLORS = [
  "#00ff88", "#ffb800", "#ff2d78", "#bf5af2", "#00e5ff",
  "#84cc16", "#f97316", "#ec4899", "#6366f1", "#14b8a6",
  "#d946ef", "#0ea5e9", "#64748b", "#f472b6", "#fb7185",
];

const expenseCategories = defaultCategories.filter((c) => c.type === "EXPENSE");

export default function BudgetsPage() {
  const [currentDate, setCurrentDate] = useState(startOfMonth(new Date()));
  const [editingCategory, setEditingCategory] = useState(null);
  const [editAmount, setEditAmount] = useState("");

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const currentYear = new Date().getFullYear();
  const YEARS = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const {
    loading: isLoadingData,
    fn: fetchBudgetData,
    data: budgetResponse,
    error: fetchError,
  } = useFetch(getBudgetData);

  const {
    loading: isUpdating,
    fn: updateBudgetFn,
    data: updateResponse,
    error: updateError,
  } = useFetch(updateCategoryBudget);

  useEffect(() => {
    fetchBudgetData(currentDate.getMonth(), currentDate.getFullYear());
  }, [currentDate]);

  useEffect(() => {
    if (updateResponse?.success) {
      toast.success("Budget updated");
      setEditingCategory(null);
      setEditAmount("");
      // refetch
      fetchBudgetData(currentDate.getMonth(), currentDate.getFullYear());
    }
  }, [updateResponse]);

  useEffect(() => {
    if (updateError) {
      toast.error(updateError.message || "Failed to update budget");
    }
    if (fetchError) {
      toast.error(fetchError.message || "Failed to load budget data");
    }
  }, [updateError, fetchError]);

  const handlePrevMonth = () => setCurrentDate((prev) => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate((prev) => addMonths(prev, 1));
  const isCurrentMonth =
    currentDate.getMonth() === new Date().getMonth() &&
    currentDate.getFullYear() === new Date().getFullYear();

  const handleSetBudget = async (categoryId) => {
    const amount = parseFloat(editAmount);
    if (isNaN(amount) || amount < 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    await updateBudgetFn(
      categoryId,
      amount,
      currentDate.getMonth(),
      currentDate.getFullYear()
    );
  };

  const handleRemoveBudget = async (categoryId) => {
    await updateBudgetFn(
      categoryId,
      0, // 0 deletes it
      currentDate.getMonth(),
      currentDate.getFullYear()
    );
  };

  const categoryBudgets = budgetResponse?.data?.budgets || {};
  const spendingData = budgetResponse?.data?.expenses || {};

  // Summary stats
  const totalBudget = Object.values(categoryBudgets).reduce((a, b) => a + b, 0);
  const totalSpent = Object.entries(spendingData).reduce((sum, [catId, amount]) => {
    if (categoryBudgets[catId]) return sum + amount;
    return sum;
  }, 0); // Only counting tracked categories against budget? Actually, let's tally all tracked spending for the budget overview, or just total spending.
  // For better summary, let's show total spent across ALL categories
  const fullTotalSpent = Object.values(spendingData).reduce((a, b) => a + b, 0);

  // Pie chart data
  const pieData = useMemo(() => {
    return expenseCategories
      .filter((cat) => spendingData[cat.id] > 0)
      .map((cat) => ({
        name: cat.name,
        value: spendingData[cat.id],
        color: cat.color,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [spendingData]);

  // Bar chart data for tracked categories
  const barData = useMemo(() => {
    return expenseCategories
      .filter((cat) => categoryBudgets[cat.id] || spendingData[cat.id] > 0)
      .map((cat) => ({
        name: cat.name.length > 10 ? cat.name.slice(0, 10) + "…" : cat.name,
        Budget: categoryBudgets[cat.id] || 0,
        Spent: spendingData[cat.id] || 0,
      }))
      .slice(0, 6);
  }, [categoryBudgets, spendingData]);

  const overBudgetCount = expenseCategories.filter((cat) => {
    const budget = categoryBudgets[cat.id];
    return budget && spendingData[cat.id] > budget;
  }).length;

  return (
    <div className="space-y-8">
      {/* Page Header with Month Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-title">Budgeting Tracker</h1>
          <p className="text-muted-foreground mt-1">
            Set category budgets and track your spending habits with visual insights.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-background border rounded-lg p-1">
          <Button variant="ghost" size="icon" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-1 min-w-[140px] justify-center text-sm font-medium">
            <Select
              value={currentDate.getMonth().toString()}
              onValueChange={(value) => setCurrentDate(new Date(currentDate.getFullYear(), parseInt(value), 1))}
            >
              <SelectTrigger className="w-[110px] bg-transparent border-0 focus:ring-0 shadow-none px-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((month, idx) => (
                  <SelectItem key={idx} value={idx.toString()}>{month}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={currentDate.getFullYear().toString()}
              onValueChange={(value) => setCurrentDate(new Date(parseInt(value), currentDate.getMonth(), 1))}
            >
              <SelectTrigger className="w-[80px] bg-transparent border-0 focus:ring-0 shadow-none px-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((year) => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextMonth}
            disabled={isCurrentMonth}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoadingData && !budgetResponse ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00e5ff]"></div>
        </div>
      ) : (
        <>
          {Object.keys(categoryBudgets).length === 0 && fullTotalSpent === 0 ? (
            <div className="text-center py-16 bg-muted/20 border border-dashed rounded-xl">
              <PieChartIcon className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No data recorded for this month</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                You haven't set any budgets or logged any expenses in {format(currentDate, "MMMM yyyy")}.
              </p>
            </div>
          ) : (
            <>
              {/* Overview Stats */}
              <div className="grid gap-4 md:grid-cols-4">
            <Card className="bg-[#00e5ff]/5 border-[#00e5ff]/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#00e5ff]/80">Total Budget</p>
                    <p className="text-2xl font-bold text-[#00e5ff] font-[family-name:var(--font-display)]">
                      ₹{totalBudget.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-2 bg-[#00e5ff]/10 rounded-full">
                    <Target className="h-5 w-5 text-[#00e5ff]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#ff2d78]/5 border-[#ff2d78]/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#ff2d78]/80">Total Spent</p>
                    <p className="text-2xl font-bold text-[#ff2d78] font-[family-name:var(--font-display)]">
                      ₹{fullTotalSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-2 bg-[#ff2d78]/10 rounded-full">
                    <Wallet className="h-5 w-5 text-[#ff2d78]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={cn(
              "border",
              totalBudget - fullTotalSpent >= 0
                ? "bg-[#00ff88]/5 border-[#00ff88]/20"
                : "bg-[#ffb800]/5 border-[#ffb800]/20"
            )}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={cn("text-sm font-medium", totalBudget - fullTotalSpent >= 0 ? "text-[#00ff88]/80" : "text-[#ffb800]/80")}>Remaining Budget</p>
                    <p className={cn("text-2xl font-bold font-[family-name:var(--font-display)]", totalBudget - fullTotalSpent >= 0 ? "text-[#00ff88]" : "text-[#ffb800]")}>
                      ₹{Math.abs(totalBudget - fullTotalSpent).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className={cn("p-2 rounded-full", totalBudget - fullTotalSpent >= 0 ? "bg-[#00ff88]/10" : "bg-[#ffb800]/10")}>
                    {totalBudget - fullTotalSpent >= 0 ? (
                      <TrendingUp className="h-5 w-5 text-[#00ff88]" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-[#ffb800]" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={cn(
              "border",
              overBudgetCount === 0 && totalBudget > 0
                ? "bg-[#00ff88]/5 border-[#00ff88]/20"
                : overBudgetCount > 0 
                  ? "bg-[#ff2d78]/5 border-[#ff2d78]/20"
                  : "bg-white/5 border-white/10"
            )}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={cn("text-sm font-medium", overBudgetCount === 0 && totalBudget > 0 ? "text-[#00ff88]/80" : overBudgetCount > 0 ? "text-[#ff2d78]/80" : "text-muted-foreground")}>Over Budget</p>
                    <p className={cn("text-2xl font-bold font-[family-name:var(--font-display)]", overBudgetCount === 0 && totalBudget > 0 ? "text-[#00ff88]" : overBudgetCount > 0 ? "text-[#ff2d78]" : "text-muted-foreground")}>
                      {totalBudget === 0 ? "—" : `${overBudgetCount} ${overBudgetCount === 1 ? "category" : "categories"}`}
                    </p>
                  </div>
                  <div className={cn("p-2 rounded-full", overBudgetCount === 0 && totalBudget > 0 ? "bg-[#00ff88]/10" : overBudgetCount > 0 ? "bg-[#ff2d78]/10" : "bg-white/5")}>
                    {totalBudget === 0 ? (
                      <Target className="h-5 w-5 text-muted-foreground" />
                    ) : overBudgetCount === 0 ? (
                      <CheckCircle2 className="h-5 w-5 text-[#00ff88]" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-[#ff2d78]" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Spending Pie Chart */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5 text-muted-foreground" />
                  Spending Breakdown
                </CardTitle>
                <CardDescription>Where your money went in {format(currentDate, "MMMM")}</CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length === 0 ? (
                  <div className="text-center py-8">
                    <PieChartIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
                    <p className="text-muted-foreground text-sm">No spending data for this month</p>
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          innerRadius={50}
                          dataKey="value"
                          stroke="none"
                          activeIndex={-1}
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          cursor={false}
                          formatter={(value) => [
                            `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
                            "Spent",
                          ]}
                          contentStyle={{
                            backgroundColor: "#1a1e2e",
                            border: "1px solid rgba(0,229,255,0.2)",
                            borderRadius: "var(--radius)",
                            fontSize: "14px",
                            color: "#ffffff",
                            boxShadow: "0 0 15px rgba(0,229,255,0.1)",
                          }}
                          itemStyle={{ color: "#ffffff" }}
                          labelStyle={{ color: "#ffffff" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {pieData.slice(0, 6).map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2 text-sm">
                      <div
                        className="w-3 h-3 rounded-sm flex-shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="truncate">{entry.name}</span>
                      <span className="ml-auto font-medium text-xs">₹{entry.value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Budget vs Spending Bar Chart */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                  Budget vs Spending
                </CardTitle>
                <CardDescription>Metrics for tracked categories</CardDescription>
              </CardHeader>
              <CardContent>
                {barData.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
                    <p className="text-muted-foreground text-sm">Set category budgets below to see the comparison</p>
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} />
                        <YAxis fontSize={12} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                        <Tooltip
                          cursor={{ fill: "rgba(0,229,255,0.06)" }}
                          formatter={(value) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                          contentStyle={{
                            backgroundColor: "#1a1e2e",
                            border: "1px solid rgba(0,229,255,0.2)",
                            borderRadius: "var(--radius)",
                            fontSize: "14px",
                            color: "#ffffff",
                            boxShadow: "0 0 15px rgba(0,229,255,0.1)",
                          }}
                          itemStyle={{ color: "#ffffff" }}
                          labelStyle={{ color: "#ffffff" }}
                        />
                        <Bar dataKey="Budget" fill="#00e5ff" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Spent" fill="#ff2d78" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-[#00e5ff]" />
                    <span>Budget</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-[#ff2d78]" />
                    <span>Spent</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
            </>
          )}

          {/* Category Budget Cards */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Category Budgets
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {expenseCategories.map((category) => {
                const budget = categoryBudgets[category.id];
                const spent = spendingData[category.id] || 0;
                
                // If there's no budget and no spending, maybe hide it initially or keep them to allow setting budget?
                // Keeping them allows users to set new budgets easily.

                const percentUsed = budget ? Math.min((spent / budget) * 100, 100) : 0;
                const isOverBudget = budget && spent > budget;
                const isEditing = editingCategory === category.id;

                return (
                  <Card
                    key={category.id}
                    className={cn(
                      "hover:shadow-md transition-all duration-300",
                      isOverBudget && "border-red-300 dark:border-red-700"
                    )}
                  >
                    <CardContent className="p-4 space-y-3">
                      {/* Category Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="font-medium text-sm truncate">{category.name}</span>
                        </div>
                        {isOverBudget && (
                          <Badge variant="destructive" className="text-xs">
                            Over budget
                          </Badge>
                        )}
                        {budget && !isOverBudget && percentUsed >= 80 && (
                          <Badge className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200">
                            {Math.round(percentUsed)}% used
                          </Badge>
                        )}
                      </div>

                      {/* Spending Info */}
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-bold truncate">
                          ₹{spent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </span>
                        {budget && (
                          <span className="text-sm text-muted-foreground ml-2">
                            of ₹{budget.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                          </span>
                        )}
                      </div>

                      {/* Progress Bar */}
                      {budget ? (
                        <div className="space-y-1">
                          <Progress
                            value={percentUsed}
                            className={cn(
                              "h-2",
                              isOverBudget
                                ? "[&>div]:bg-red-500"
                                : percentUsed >= 80
                                  ? "[&>div]:bg-yellow-500"
                                  : "[&>div]:bg-green-500"
                            )}
                          />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{Math.round(percentUsed)}% used</span>
                            <span>
                              {isOverBudget
                                ? `₹${(spent - budget).toLocaleString("en-IN", { maximumFractionDigits: 0 })} over`
                                : `₹${(budget - spent).toLocaleString("en-IN", { maximumFractionDigits: 0 })} left`}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-2 mb-4" /> // Spacing holder if no budget
                      )}

                      {/* Set/Edit Budget */}
                      {isEditing ? (
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Amount (₹)"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="h-8 text-sm"
                            autoFocus
                            disabled={isUpdating}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSetBudget(category.id);
                              if (e.key === "Escape") setEditingCategory(null);
                            }}
                          />
                          <Button
                            size="sm"
                            className="h-8"
                            disabled={isUpdating}
                            onClick={() => handleSetBudget(category.id)}
                          >
                            Save
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs flex-1"
                            onClick={() => {
                              setEditingCategory(category.id);
                              setEditAmount(budget?.toString() || "");
                            }}
                          >
                            {budget ? "Edit Budget" : "Set Budget"}
                          </Button>
                          {budget && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                              disabled={isUpdating}
                              onClick={() => handleRemoveBudget(category.id)}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
