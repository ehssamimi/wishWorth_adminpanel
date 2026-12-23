"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import {
  Check,
  ChevronsUpDown,
  LineChart as LineChartIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { marketDataApi } from "@/lib/api";
import { cn } from "@/lib/utils";

type Currency = "usd" | "toman" | "try";

const CURRENCY_LABEL: Record<Currency, string> = {
  usd: "USD ($)",
  toman: "Toman",
  try: "Lira (₺)",
};

const RANGES = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
  { label: "1 year", value: 365 },
  { label: "All (10y)", value: 3650 },
];

function priceOf(
  point: { priceUsd: number; priceToman: number; priceTry: number },
  currency: Currency
): number {
  if (currency === "usd") return point.priceUsd;
  if (currency === "toman") return point.priceToman;
  return point.priceTry;
}

function formatPrice(value: number, currency: Currency): string {
  const digits = value !== 0 && Math.abs(value) < 1 ? 6 : 2;
  const s = value.toLocaleString(undefined, { maximumFractionDigits: digits });
  if (currency === "usd") return `$${s}`;
  if (currency === "try") return `₺${s}`;
  return `${s} T`;
}

/** "Price History" tab: pick an asset and chart its daily snapshots. */
export function AssetPriceHistory({
  initialSymbol = "",
}: {
  initialSymbol?: string;
}) {
  const [preferredSymbol, setSymbol] = React.useState(
    initialSymbol.toUpperCase()
  );
  const [days, setDays] = React.useState(initialSymbol ? 3650 : 30);
  const [currency, setCurrency] = React.useState<Currency>("usd");
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [assetSearch, setAssetSearch] = React.useState("");
  const assetListRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    if (pickerOpen && assetListRef.current) {
      assetListRef.current.scrollTop = 0;
    }
  }, [assetSearch, pickerOpen]);

  const assetsQuery = useQuery({
    queryKey: ["admin", "market-history", "assets", days],
    queryFn: () => marketDataApi.historyAssets(days),
  });
  const assets = assetsQuery.data ?? [];
  const symbol =
    preferredSymbol ||
    (assets.find((asset) => asset.symbol === "BTC") ?? assets[0])?.symbol ||
    "";
  const selected = assets.find((asset) => asset.symbol === symbol);

  const {
    data: points = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin", "market-history", symbol, days],
    queryFn: () => marketDataApi.history(symbol, days),
    enabled: !!symbol,
  });

  const chartData = React.useMemo(
    () =>
      points.map((p) => ({
        date: format(new Date(p.snapshotDate), "MMM d"),
        price: priceOf(p, currency),
      })),
    [points, currency]
  );

  const chartConfig: ChartConfig = {
    price: {
      label: CURRENCY_LABEL[currency],
      color: "var(--chart-1, hsl(221 83% 53%))",
    },
  };

  const last = points.at(-1);

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              <LineChartIcon className="size-4" />
              Price history
              {selected
                ? ` - ${selected.nameEn} (${symbol})`
                : symbol
                  ? ` - ${symbol}`
                  : ""}
            </CardTitle>
            <CardDescription>
              {last
                ? `Latest: ${formatPrice(priceOf(last, currency), currency)} on ${format(
                    new Date(last.snapshotDate),
                    "PPP"
                  )}`
                : "Daily snapshots recorded by the market-data job."}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={pickerOpen}
                  aria-label="Asset"
                  className="w-[240px] justify-between font-normal"
                >
                  <span className="truncate">
                    {selected
                      ? `${selected.symbol} — ${selected.nameEn}`
                      : symbol || "Select asset"}
                  </span>
                  <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[280px] p-0" align="start">
                <Command>
                  <CommandInput
                    placeholder="Search asset…"
                    value={assetSearch}
                    onValueChange={setAssetSearch}
                  />
                  <CommandList ref={assetListRef} className="max-h-72">
                    <CommandEmpty>No asset found.</CommandEmpty>
                    <CommandGroup>
                      {assets.map((a) => (
                        <CommandItem
                          key={a.id}
                          value={`${a.symbol} ${a.nameEn} ${a.nameFa}`}
                          onSelect={() => {
                            setSymbol(a.symbol);
                            setPickerOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 size-4",
                              symbol === a.symbol ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <span className="truncate">
                            {a.symbol} — {a.nameEn}
                          </span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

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

            <Select
              value={currency}
              onValueChange={(v) => setCurrency(v as Currency)}
            >
              <SelectTrigger className="w-[130px]" aria-label="Currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CURRENCY_LABEL) as Currency[]).map((c) => (
                  <SelectItem key={c} value={c}>
                    {CURRENCY_LABEL[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {assetsQuery.isError || isError ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Could not load price history.
          </div>
        ) : assetsQuery.isLoading || isLoading ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Loading history…
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center gap-1 text-center">
            <p className="text-sm font-medium">
              No price history in this period
            </p>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-72 w-full">
            <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
              <defs>
                <linearGradient id="fillPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-price)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-price)"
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
                width={90}
                domain={["auto", "auto"]}
                tickFormatter={(v: number) =>
                  v.toLocaleString(undefined, {
                    notation: Math.abs(v) >= 1_000_000 ? "compact" : "standard",
                    maximumFractionDigits: Math.abs(v) < 1 ? 6 : 2,
                  })
                }
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatPrice(Number(value), currency)}
                  />
                }
              />
              <Area
                dataKey="price"
                type="monotone"
                stroke="var(--color-price)"
                strokeWidth={2}
                fill="url(#fillPrice)"
                dot={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
