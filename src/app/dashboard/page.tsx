"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { Crown, Gift, TrendingUp, Users, Wallet } from "lucide-react";

import { usePageTitle } from "@/hooks/use-page-title";
import { DashboardStatCard } from "@/components/dashboard-stat-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dashboardApi } from "@/lib/api";

const RANGES = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
];

const userGrowthConfig: ChartConfig = {
  newUsers: {
    label: "New users",
    color: "var(--chart-1, hsl(221 83% 53%))",
  },
};

const wishesConfig: ChartConfig = {
  count: {
    label: "Wishes",
    color: "var(--chart-1, hsl(221 83% 53%))",
  },
};

function formatCount(value: number | undefined, loading: boolean): string {
  if (loading) return "…";
  return (value ?? 0).toLocaleString();
}

function ChartEmpty({ loading }: { loading: boolean }) {
  return (
    <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
      {loading ? "Loading…" : "No data for this range yet."}
    </div>
  );
}

export default function Page() {
  const { title } = usePageTitle();
  const [days, setDays] = React.useState(30);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: dashboardApi.stats,
  });

  const { data: growth, isLoading: growthLoading } = useQuery({
    queryKey: ["admin", "dashboard", "user-growth", days],
    queryFn: () => dashboardApi.userGrowth(days),
  });

  const { data: wishes, isLoading: wishesLoading } = useQuery({
    queryKey: ["admin", "dashboard", "wishes-per-day", days],
    queryFn: () => dashboardApi.wishesPerDay(days),
  });

  const growthData = React.useMemo(
    () =>
      (growth?.points ?? []).map((p) => ({
        ...p,
        date: format(new Date(p.date), "MMM d"),
      })),
    [growth]
  );

  const wishesData = React.useMemo(
    () =>
      (wishes?.points ?? []).map((p) => ({
        ...p,
        date: format(new Date(p.date), "MMM d"),
      })),
    [wishes]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="admin-page-title">{title}</h1>
        <p className="text-sm text-muted-foreground">
          Welcome to your admin dashboard.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <DashboardStatCard
          label="Total Users"
          value={formatCount(stats?.totalUsers, statsLoading)}
          icon={<Users className="size-4 text-muted-foreground" />}
        />
        <DashboardStatCard
          label="Total Wishes"
          value={formatCount(stats?.totalWishes, statsLoading)}
          icon={<Gift className="size-4 text-muted-foreground" />}
        />
        <DashboardStatCard
          label="Subscription Users"
          value={formatCount(stats?.totalSubscriptionUsers, statsLoading)}
          icon={<Crown className="size-4 text-muted-foreground" />}
        />
        <DashboardStatCard
          label="Total Funds"
          value={formatCount(stats?.totalFunds, statsLoading)}
          icon={<Wallet className="size-4 text-muted-foreground" />}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="size-4" />
                User growth
              </CardTitle>
              <CardDescription>
                New user signups per day over the last {days} days.
              </CardDescription>
            </div>
            <Select
              value={String(days)}
              onValueChange={(v) => setDays(Number(v))}
            >
              <SelectTrigger className="w-[120px]" aria-label="Range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGES.map((r) => (
                  <SelectItem key={r.value} value={String(r.value)}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {growthLoading || growthData.length === 0 ? (
            <ChartEmpty loading={growthLoading} />
          ) : (
            <ChartContainer config={userGrowthConfig} className="h-72 w-full">
              <AreaChart data={growthData} margin={{ left: 12, right: 12 }}>
                <defs>
                  <linearGradient id="fillNewUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-newUsers)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-newUsers)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={40}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Area
                  dataKey="newUsers"
                  type="monotone"
                  stroke="var(--color-newUsers)"
                  strokeWidth={2}
                  fill="url(#fillNewUsers)"
                  dot={false}
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-1">
          <CardTitle className="flex items-center gap-2">
            <Gift className="size-4" />
            Wishes per day
          </CardTitle>
          <CardDescription>
            New wishes created over the last {days} days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {wishesLoading || wishesData.length === 0 ? (
            <ChartEmpty loading={wishesLoading} />
          ) : (
            <ChartContainer config={wishesConfig} className="h-72 w-full">
              <BarChart data={wishesData} margin={{ left: 12, right: 12 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={40}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
