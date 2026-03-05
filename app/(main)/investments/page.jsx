"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  TrendingUp,
  Plus,
  Trash2,
  AlertTriangle,
  Shield,
  Zap,
  BarChart3,
  Rocket,
  ChevronDown,
  ChevronUp,
  Landmark,
  Lock,
  Gem,
  Building2,
  Receipt,
  Wallet,
  PiggyBank,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { stocksAndFunds, riskProfiles } from "@/data/investments";

// Map icon name strings from data to actual components
const ICON_MAP = {
  BarChart3,
  TrendingUp,
  Building: Building2,
  Rocket,
  Zap,
  Receipt,
  Shield,
  Gem,
  Landmark,
  Lock,
};

const getIcon = (iconName) => ICON_MAP[iconName] || TrendingUp;

const RISK_COLORS = {
  "Very Low": "#22c55e",
  Low: "#84cc16",
  Moderate: "#3b82f6",
  "Moderate-High": "#f59e0b",
  High: "#f97316",
  "Very High": "#ef4444",
};

const PIE_COLORS = [
  "#00e5ff", "#bf5af2", "#00ff88", "#f97316", "#ff2d78",
  "#ffb800", "#14b8a6", "#ec4899", "#6366f1", "#64748b",
];

const STORAGE_KEY = "fortified-investment-portfolio";

function formatINR(value) {
  return `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function InvestmentsPage() {
  const [portfolio, setPortfolio] = useState([]);
  const [selectedFund, setSelectedFund] = useState("");
  const [investAmount, setInvestAmount] = useState("");
  const [timeHorizon, setTimeHorizon] = useState("5yr");
  const [expandedHolding, setExpandedHolding] = useState(null);
  const [isSIPMode, setIsSIPMode] = useState(false);
  const [sipMonthlyAmount, setSipMonthlyAmount] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [addError, setAddError] = useState("");

  // Hydrate portfolio from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPortfolio(parsed);
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Persist portfolio to localStorage
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio));
  }, [portfolio, hydrated]);

  const addToPortfolio = () => {
    setAddError("");
    const fund = stocksAndFunds.find((f) => f.id === selectedFund);
    if (!fund) return;
    const amount = parseFloat(investAmount);
    if (isNaN(amount) || amount <= 0) {
      setAddError("Please enter a valid amount.");
      return;
    }
    if (amount < fund.minInvestment) {
      setAddError(`Minimum investment for ${fund.name} is ₹${fund.minInvestment}.`);
      return;
    }

    const existing = portfolio.find((p) => p.id === fund.id);
    if (existing) {
      setPortfolio(
        portfolio.map((p) =>
          p.id === fund.id ? { ...p, amount: p.amount + amount } : p
        )
      );
    } else {
      setPortfolio([...portfolio, { ...fund, amount }]);
    }
    setSelectedFund("");
    setInvestAmount("");
    setAddError("");
  };

  const removeFromPortfolio = (id) => {
    setPortfolio(portfolio.filter((p) => p.id !== id));
    if (expandedHolding === id) setExpandedHolding(null);
  };

  const clearPortfolio = () => {
    setPortfolio([]);
    setExpandedHolding(null);
  };

  const applyRiskProfile = (profile) => {
    const newPortfolio = [];
    const baseAmount = 10000;

    Object.entries(profile.allocation).forEach(([category, pct]) => {
      const matchingFunds = stocksAndFunds.filter((f) => f.category === category);
      if (matchingFunds.length > 0) {
        const fund = matchingFunds[0];
        const amount = Math.round((baseAmount * pct) / 100);
        if (amount > 0) {
          newPortfolio.push({ ...fund, amount });
        }
      }
    });

    setPortfolio(newPortfolio);
  };

  // Portfolio metrics
  const totalInvested = portfolio.reduce((sum, p) => sum + p.amount, 0);

  const getYearsFromHorizon = useCallback((h) => {
    return h === "1yr" ? 1 : h === "3yr" ? 3 : 5;
  }, []);

  // Lump-sum projection (chart data)
  const portfolioReturns = useMemo(() => {
    if (portfolio.length === 0) return [];

    const years = getYearsFromHorizon(timeHorizon);
    const months = years * 12;
    const data = [];

    for (let month = 0; month <= months; month++) {
      const point = { month };
      let totalValue = 0;

      portfolio.forEach((item) => {
        const annualReturn = item.historicalReturns[timeHorizon] / 100;
        const monthlyReturn = annualReturn / 12;
        const variance = Math.sin(month * 0.3 + item.id.length) * 0.005;
        const value = item.amount * Math.pow(1 + monthlyReturn + variance, month);
        totalValue += value;
      });

      point.value = Math.round(totalValue);
      point.invested = totalInvested;
      data.push(point);
    }

    return data;
  }, [portfolio, timeHorizon, totalInvested, getYearsFromHorizon]);

  // SIP projection
  const sipReturns = useMemo(() => {
    const monthly = parseFloat(sipMonthlyAmount);
    if (!selectedFund || isNaN(monthly) || monthly <= 0) return [];

    const fund = stocksAndFunds.find((f) => f.id === selectedFund);
    if (!fund) return [];

    const years = getYearsFromHorizon(timeHorizon);
    const months = years * 12;
    const annualReturn = fund.historicalReturns[timeHorizon] / 100;
    const monthlyReturn = annualReturn / 12;
    const data = [];

    let totalInv = 0;
    let totalVal = 0;

    for (let month = 0; month <= months; month++) {
      if (month > 0) {
        totalInv += monthly;
        totalVal = (totalVal + monthly) * (1 + monthlyReturn);
      }
      data.push({
        month,
        invested: Math.round(totalInv),
        value: Math.round(totalVal),
      });
    }

    return data;
  }, [selectedFund, sipMonthlyAmount, timeHorizon, getYearsFromHorizon]);

  // Summary stats
  const projectedValue =
    portfolioReturns.length > 0
      ? portfolioReturns[portfolioReturns.length - 1].value
      : 0;
  const totalReturn = projectedValue - totalInvested;
  const returnPercent =
    totalInvested > 0 ? ((totalReturn / totalInvested) * 100).toFixed(1) : 0;

  // Weighted average risk
  const avgRisk = useMemo(() => {
    if (portfolio.length === 0) return "N/A";
    const riskValues = {
      "Very Low": 1,
      Low: 2,
      Moderate: 3,
      "Moderate-High": 4,
      High: 5,
      "Very High": 6,
    };
    const weighted = portfolio.reduce(
      (sum, p) => sum + (riskValues[p.risk] || 3) * p.amount,
      0
    );
    const avg = weighted / totalInvested;
    if (avg <= 1.5) return "Very Low";
    if (avg <= 2.5) return "Low";
    if (avg <= 3.5) return "Moderate";
    if (avg <= 4.5) return "Moderate-High";
    if (avg <= 5.5) return "High";
    return "Very High";
  }, [portfolio, totalInvested]);

  // Category allocation for progress bars
  const categoryAllocation = useMemo(() => {
    const cats = {};
    portfolio.forEach((p) => {
      cats[p.category] = (cats[p.category] || 0) + p.amount;
    });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [portfolio]);

  // Fund allocation for pie chart
  const allocationData = portfolio.map((p) => ({
    name: p.name,
    value: p.amount,
    color: p.color,
  }));

  // Per-holding projected value (same formula as the chart for consistency)
  const getHoldingProjection = useCallback(
    (item) => {
      const years = getYearsFromHorizon(timeHorizon);
      const months = years * 12;
      const annualReturn = item.historicalReturns[timeHorizon] / 100;
      const monthlyReturn = annualReturn / 12;

      let value = item.amount;
      for (let m = 1; m <= months; m++) {
        const variance = Math.sin(m * 0.3 + item.id.length) * 0.005;
        value = value * (1 + monthlyReturn + variance);
      }
      return Math.round(value);
    },
    [timeHorizon, getYearsFromHorizon]
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-title flex items-center gap-2">
            Investment Simulator
          </h1>
          <p className="text-muted-foreground mt-1">
            Build mock portfolios, simulate returns &amp; learn investing — 100%
            risk-free.
          </p>
        </div>
        {portfolio.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearPortfolio}
            className="text-red-500 hover:text-red-600"
          >
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Reset Portfolio
          </Button>
        )}
      </div>

      {/* Quick Start: Risk Profiles (shown when portfolio is empty) */}
      {portfolio.length === 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Quick Start — Pick a Risk Profile
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {riskProfiles.map((profile) => (
              <Card
                key={profile.name}
                className="cursor-pointer hover:shadow-md transition-all duration-300 hover:scale-[1.02] border-2 hover:border-opacity-60"
                style={{ borderColor: profile.color + "40" }}
                onClick={() => applyRiskProfile(profile)}
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3
                      className="font-semibold"
                      style={{ color: profile.color }}
                    >
                      {profile.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {profile.description}
                  </p>
                  <div className="space-y-1.5">
                    {Object.entries(profile.allocation).map(([cat, pct]) => (
                      <div key={cat} className="flex items-center gap-2">
                        <span className="text-xs w-14 text-muted-foreground">
                          {cat}
                        </span>
                        <Progress value={pct} className="flex-1 h-2" />
                        <span className="text-xs font-medium w-8 text-right">
                          {pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground text-center pt-1">
                    Click to auto-build ₹10,000 portfolio
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Portfolio Builder / SIP Calculator */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {isSIPMode ? "SIP Calculator" : "Build Your Portfolio"}
              </CardTitle>
              <CardDescription>
                {isSIPMode
                  ? "See how monthly investments (SIP) grow over time"
                  : "Select investments and allocate lump-sum amounts"}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Lump Sum</span>
              <Switch checked={isSIPMode} onCheckedChange={setIsSIPMode} />
              <span className="text-xs text-muted-foreground">SIP</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isSIPMode ? (
            /* ===== Lump-sum mode ===== */
            <>
              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={selectedFund} onValueChange={setSelectedFund}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select an investment..." />
                  </SelectTrigger>
                  <SelectContent>
                    {stocksAndFunds.map((fund) => {
                      const Icon = getIcon(fund.icon);
                      return (
                        <SelectItem key={fund.id} value={fund.id}>
                          <div className="flex items-center gap-2">
                            <Icon
                              className="h-3.5 w-3.5"
                              style={{ color: fund.color }}
                            />
                            {fund.name}
                            <span className="text-xs text-muted-foreground">
                              ({fund.risk})
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder={
                    selectedFund
                      ? `Min ₹${stocksAndFunds.find((f) => f.id === selectedFund)?.minInvestment ?? 0}`
                      : "Amount (₹)"
                  }
                  value={investAmount}
                  onChange={(e) => { setInvestAmount(e.target.value); setAddError(""); }}
                  className="w-full sm:w-40"
                  min={0}
                />
                <Button
                  onClick={addToPortfolio}
                  disabled={!selectedFund || !investAmount}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>

              {/* Validation error */}
              {addError && (
                <p className="text-sm text-red-500 font-medium flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {addError}
                </p>
              )}

              {/* Selected Fund Info */}
              {selectedFund && (
                <div className="p-3 rounded-lg bg-muted/50 text-sm">
                  {(() => {
                    const fund = stocksAndFunds.find(
                      (f) => f.id === selectedFund
                    );
                    if (!fund) return null;
                    return (
                      <div className="space-y-2">
                        <p className="text-muted-foreground text-xs">
                          {fund.description}
                        </p>
                        <div className="flex flex-wrap gap-4">
                          <span>
                            <strong>Type:</strong> {fund.type}
                          </span>
                          <span>
                            <strong>Risk:</strong>{" "}
                            <span style={{ color: RISK_COLORS[fund.risk] }}>
                              {fund.risk}
                            </span>
                          </span>
                          <span>
                            <strong>Min:</strong> ₹{fund.minInvestment}
                          </span>
                          <span>
                            <strong>Expense Ratio:</strong>{" "}
                            {fund.expenseRatio}%
                          </span>
                          <span>
                            <strong>1Y:</strong>{" "}
                            <span className="text-green-600">
                              {fund.historicalReturns["1yr"]}%
                            </span>
                          </span>
                          <span>
                            <strong>3Y:</strong>{" "}
                            <span className="text-green-600">
                              {fund.historicalReturns["3yr"]}%
                            </span>
                          </span>
                          <span>
                            <strong>5Y:</strong>{" "}
                            <span className="text-green-600">
                              {fund.historicalReturns["5yr"]}%
                            </span>
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </>
          ) : (
            /* ===== SIP Mode ===== */
            <>
              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={selectedFund} onValueChange={setSelectedFund}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a fund for SIP..." />
                  </SelectTrigger>
                  <SelectContent>
                    {stocksAndFunds.map((fund) => {
                      const Icon = getIcon(fund.icon);
                      return (
                        <SelectItem key={fund.id} value={fund.id}>
                          <div className="flex items-center gap-2">
                            <Icon
                              className="h-3.5 w-3.5"
                              style={{ color: fund.color }}
                            />
                            {fund.name}
                            <span className="text-xs text-muted-foreground">
                              ({fund.historicalReturns["5yr"]}% / 5yr)
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder="Monthly SIP (₹)"
                  value={sipMonthlyAmount}
                  onChange={(e) => setSipMonthlyAmount(e.target.value)}
                  className="w-full sm:w-44"
                  min={100}
                />
                <Select value={timeHorizon} onValueChange={setTimeHorizon}>
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1yr">1 Year</SelectItem>
                    <SelectItem value="3yr">3 Years</SelectItem>
                    <SelectItem value="5yr">5 Years</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {sipReturns.length > 1 && (
                <div className="space-y-4">
                  {/* SIP Summary */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="p-3 rounded-lg bg-[#00e5ff]/5 border border-[#00e5ff]/20">
                      <p className="text-xs text-[#00e5ff] font-medium">
                        Total Invested
                      </p>
                      <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                        {formatINR(sipReturns[sipReturns.length - 1].invested)}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                      <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                        Projected Value
                      </p>
                      <p className="text-lg font-bold text-green-700 dark:text-green-300">
                        {formatINR(sipReturns[sipReturns.length - 1].value)}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        Wealth Gained
                      </p>
                      <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                        {formatINR(
                          sipReturns[sipReturns.length - 1].value -
                            sipReturns[sipReturns.length - 1].invested
                        )}
                      </p>
                    </div>
                  </div>

                  {/* SIP Chart */}
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={sipReturns}
                        margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="opacity-30"
                        />
                        <XAxis
                          dataKey="month"
                          fontSize={12}
                          tickLine={false}
                          tickFormatter={(v) => {
                            if (v === 0) return "Start";
                            if (v % 12 === 0) return `Y${v / 12}`;
                            return "";
                          }}
                          interval={Math.max(
                            1,
                            Math.floor(sipReturns.length / 8)
                          )}
                        />
                        <YAxis
                          fontSize={12}
                          tickLine={false}
                          tickFormatter={(v) =>
                            v >= 100000
                              ? `₹${(v / 100000).toFixed(1)}L`
                              : `₹${(v / 1000).toFixed(0)}k`
                          }
                        />
                        <Tooltip
                          formatter={(value, name) => [
                            formatINR(value),
                            name === "invested"
                              ? "Amount Invested"
                              : "Portfolio Value",
                          ]}
                          labelFormatter={(label) => `Month ${label}`}
                          contentStyle={{
                            backgroundColor: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "var(--radius)",
                            fontSize: "13px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="invested"
                          stroke="#94a3b8"
                          fill="#94a3b820"
                          strokeWidth={2}
                          dot={false}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#00e5ff"
                          fill="#00e5ff15"
                          strokeWidth={2.5}
                          dot={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 bg-slate-400 rounded" />
                      Amount Invested
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 bg-green-500 rounded" />
                      Portfolio Value
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* ===== Portfolio Section (visible when holdings exist) ===== */}
      {portfolio.length > 0 && (
        <>
          {/* Summary Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="bg-[#00e5ff]/5 border-[#00e5ff]/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#00e5ff]/80">
                      Total Invested
                    </p>
                    <p className="text-2xl font-bold text-[#00e5ff] font-[family-name:var(--font-display)]">
                      {formatINR(totalInvested)}
                    </p>
                  </div>
                  <div className="p-2 bg-[#00e5ff]/10 rounded-full">
                    <Wallet className="h-5 w-5 text-[#00e5ff]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#00ff88]/5 border-[#00ff88]/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#00ff88]/80">
                      Projected ({timeHorizon.replace("yr", "Y")})
                    </p>
                    <p className="text-2xl font-bold text-[#00ff88] font-[family-name:var(--font-display)]">
                      {formatINR(projectedValue)}
                    </p>
                  </div>
                  <div className="p-2 bg-[#00ff88]/10 rounded-full">
                    <TrendingUp className="h-5 w-5 text-[#00ff88]" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className={cn(
                "border",
                totalReturn >= 0
                  ? "bg-[#00ff88]/5 border-[#00ff88]/20"
                  : "bg-[#ff2d78]/5 border-[#ff2d78]/20"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className={cn(
                        "text-sm font-medium",
                        totalReturn >= 0
                          ? "text-[#00ff88]/80"
                          : "text-[#ff2d78]/80"
                      )}
                    >
                      Est. Returns
                    </p>
                    <p
                      className={cn(
                        "text-2xl font-bold font-[family-name:var(--font-display)]",
                        totalReturn >= 0
                          ? "text-[#00ff88]"
                          : "text-[#ff2d78]"
                      )}
                    >
                      {totalReturn >= 0 ? "+" : "-"}
                      {formatINR(Math.abs(totalReturn))}
                    </p>
                  </div>
                  <Badge
                    className="text-sm"
                    style={{
                      backgroundColor:
                        (totalReturn >= 0 ? "#00ff88" : "#ff2d78") + "20",
                      color: totalReturn >= 0 ? "#00ff88" : "#ff2d78",
                    }}
                  >
                    {totalReturn >= 0 ? "+" : ""}
                    {returnPercent}%
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#bf5af2]/5 border-[#bf5af2]/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#bf5af2]/80">
                      Risk Level
                    </p>
                    <p
                      className="text-2xl font-bold font-[family-name:var(--font-display)]"
                      style={{ color: RISK_COLORS[avgRisk] || "#bf5af2" }}
                    >
                      {avgRisk}
                    </p>
                  </div>
                  <div className="p-2 bg-[#bf5af2]/10 rounded-full">
                    <Shield className="h-5 w-5 text-[#bf5af2]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Returns Projection Chart */}
            <Card className="md:col-span-2 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-muted-foreground" />
                    Projected Returns
                  </CardTitle>
                  <CardDescription>
                    Simulated portfolio growth over time
                  </CardDescription>
                </div>
                <Select value={timeHorizon} onValueChange={setTimeHorizon}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1yr">1 Year</SelectItem>
                    <SelectItem value="3yr">3 Years</SelectItem>
                    <SelectItem value="5yr">5 Years</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={portfolioReturns}
                      margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient
                          id="portfolioGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#3b82f6"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="100%"
                            stopColor="#3b82f6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="opacity-30"
                      />
                      <XAxis
                        dataKey="month"
                        fontSize={12}
                        tickLine={false}
                        tickFormatter={(v) => {
                          if (v === 0) return "Start";
                          if (v % 12 === 0) return `Y${v / 12}`;
                          return "";
                        }}
                        interval={Math.max(
                          1,
                          Math.floor(portfolioReturns.length / 8)
                        )}
                      />
                      <YAxis
                        fontSize={12}
                        tickLine={false}
                        tickFormatter={(v) =>
                          v >= 100000
                            ? `₹${(v / 100000).toFixed(1)}L`
                            : `₹${(v / 1000).toFixed(0)}k`
                        }
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          formatINR(value),
                          name === "invested" ? "Invested" : "Portfolio Value",
                        ]}
                        labelFormatter={(label) => `Month ${label}`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          fontSize: "13px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="invested"
                        stroke="#94a3b8"
                        fill="none"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#3b82f6"
                        fill="url(#portfolioGrad)"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground mt-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 bg-slate-400 rounded" />
                    Amount Invested
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 bg-blue-500 rounded" />
                    Portfolio Value
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Allocation Pie Chart + Category Split */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-lg">Portfolio Allocation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        outerRadius={75}
                        innerRadius={40}
                        dataKey="value"
                        stroke="none"
                        activeIndex={-1}
                      >
                        {allocationData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={
                              entry.color || PIE_COLORS[i % PIE_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        cursor={false}
                        formatter={(value) => formatINR(value)}
                        contentStyle={{
                          backgroundColor: "#1a1e2e",
                          border: "1px solid rgba(0,229,255,0.2)",
                          borderRadius: "var(--radius)",
                          fontSize: "12px",
                          color: "#ffffff",
                          boxShadow: "0 0 15px rgba(0,229,255,0.1)",
                        }}
                        itemStyle={{ color: "#ffffff" }}
                        labelStyle={{ color: "#ffffff" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Fund breakdown */}
                <div className="space-y-2">
                  {allocationData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-sm"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate max-w-[120px]">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-medium">
                        {((item.value / totalInvested) * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>

                {/* Category split */}
                {categoryAllocation.length > 1 && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        By Category
                      </p>
                      {categoryAllocation.map((cat) => (
                        <div key={cat.name} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{cat.name}</span>
                            <span className="font-medium">
                              {((cat.value / totalInvested) * 100).toFixed(0)}%
                            </span>
                          </div>
                          <Progress
                            value={(cat.value / totalInvested) * 100}
                            className="h-1.5"
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Holdings Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PiggyBank className="h-5 w-5 text-muted-foreground" />
                Your Holdings
                <Badge variant="secondary" className="ml-1">
                  {portfolio.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {portfolio.map((item) => {
                  const Icon = getIcon(item.icon);
                  const projValue = getHoldingProjection(item);
                  const gain = projValue - item.amount;
                  const gainPct = ((gain / item.amount) * 100).toFixed(1);
                  const isExpanded = expandedHolding === item.id;

                  return (
                    <div
                      key={item.id}
                      className="border rounded-lg overflow-hidden hover:bg-muted/20 transition-colors"
                    >
                      <div
                        className="flex items-center justify-between p-4 cursor-pointer"
                        onClick={() =>
                          setExpandedHolding(isExpanded ? null : item.id)
                        }
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: item.color + "20" }}
                          >
                            <Icon
                              className="h-5 w-5"
                              style={{ color: item.color }}
                            />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{item.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Badge
                                variant="outline"
                                className="text-xs py-0"
                              >
                                {item.type}
                              </Badge>
                              <span
                                style={{ color: RISK_COLORS[item.risk] }}
                              >
                                {item.risk} risk
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-semibold text-sm">
                              {formatINR(item.amount)}
                            </p>
                            <p
                              className={cn(
                                "text-xs font-medium",
                                gain >= 0 ? "text-green-600" : "text-red-600"
                              )}
                            >
                              {gain >= 0 ? "+" : ""}
                              {formatINR(gain)} ({gainPct}%)
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromPortfolio(item.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>

                      {/* Expanded details */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-0 border-t bg-muted/30">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Category
                              </p>
                              <p className="text-sm font-medium">
                                {item.category}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Expense Ratio
                              </p>
                              <p className="text-sm font-medium">
                                {item.expenseRatio}%
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Min. Investment
                              </p>
                              <p className="text-sm font-medium">
                                ₹{item.minInvestment}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Projected (
                                {timeHorizon.replace("yr", "Y")})
                              </p>
                              <p className="text-sm font-medium text-green-600">
                                {formatINR(projValue)}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground mt-3">
                            {item.description}
                          </p>
                          <div className="flex gap-6 mt-3 text-xs">
                            <div>
                              <span className="text-muted-foreground">
                                1Y Return:{" "}
                              </span>
                              <span className="font-medium text-green-600">
                                {item.historicalReturns["1yr"]}%
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                3Y Return:{" "}
                              </span>
                              <span className="font-medium text-green-600">
                                {item.historicalReturns["3yr"]}%
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                5Y Return:{" "}
                              </span>
                              <span className="font-medium text-green-600">
                                {item.historicalReturns["5yr"]}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/10">
            <CardContent className="p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-300">
                <p className="font-medium">Disclaimer</p>
                <p className="mt-1 text-xs">
                  This is a simulation tool for educational purposes only. Past
                  returns do not guarantee future performance. Actual investment
                  returns may vary significantly. Please consult a certified
                  financial advisor before making real investments.
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty state hint */}
      {portfolio.length === 0 && !isSIPMode && (
        <div className="text-center py-8 space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/50 mb-2">
            <PiggyBank className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">No investments yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Pick a risk profile above for a quick start, or manually select
            investments from the catalog below to build your own portfolio.
          </p>
        </div>
      )}

      {/* Available Investments Catalog */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Rocket className="h-5 w-5" />
          Available Investments
          <Badge variant="secondary">{stocksAndFunds.length}</Badge>
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stocksAndFunds.map((fund) => {
            const Icon = getIcon(fund.icon);
            const isInPortfolio = portfolio.some((p) => p.id === fund.id);

            return (
              <Card
                key={fund.id}
                className={cn(
                  "hover:shadow-md transition-all duration-300 cursor-pointer",
                  isInPortfolio && "ring-2 ring-blue-400/50"
                )}
                onClick={() => {
                  setSelectedFund(fund.id);
                  if (isSIPMode) return;
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: fund.color + "20" }}
                      >
                        <Icon
                          className="h-4 w-4"
                          style={{ color: fund.color }}
                        />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{fund.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {fund.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isInPortfolio && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] py-0 px-1.5"
                        >
                          Added
                        </Badge>
                      )}
                      <Badge
                        className="text-xs"
                        style={{
                          backgroundColor: RISK_COLORS[fund.risk] + "20",
                          color: RISK_COLORS[fund.risk],
                        }}
                      >
                        {fund.risk}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {fund.description}
                  </p>
                  <div className="flex justify-between text-xs">
                    <div>
                      <span className="text-muted-foreground">1Y: </span>
                      <span className="font-medium text-green-600">
                        {fund.historicalReturns["1yr"]}%
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">3Y: </span>
                      <span className="font-medium text-green-600">
                        {fund.historicalReturns["3yr"]}%
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">5Y: </span>
                      <span className="font-medium text-green-600">
                        {fund.historicalReturns["5yr"]}%
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground flex justify-between">
                    <span>Min. ₹{fund.minInvestment}</span>
                    <span>Expense: {fund.expenseRatio}%</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
