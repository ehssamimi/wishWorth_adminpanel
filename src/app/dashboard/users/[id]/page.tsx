"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Crown, Mail, UserRound } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usersApi } from "@/lib/api";
import type { UserFund, UserHolding, UserWish } from "@/models/admin-user";

const currency = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function ResourceTable({
  title,
  description,
  data,
  columns,
  loading,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: {
  title: string;
  description: string;
  data: unknown[];
  columns: ColumnDef<unknown>[];
  loading: boolean;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="border-b px-5 py-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="font-satoshi text-base font-bold">{title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {total.toLocaleString()} records
          </span>
        </div>
      </div>
      <DataTable
        data={data}
        columns={columns}
        schema={null}
        isLoading={loading}
        embedded
        headerTone="plain"
        searchable={false}
        exportable={false}
        serverPagination
        totalPages={totalPages}
        totalItemCount={total}
        currentPage={page}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </section>
  );
}

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const userId = params.id;

  const [assetsPage, setAssetsPage] = React.useState(1);
  const [assetsSize, setAssetsSize] = React.useState(10);
  const [wishesPage, setWishesPage] = React.useState(1);
  const [wishesSize, setWishesSize] = React.useState(10);
  const [fundsPage, setFundsPage] = React.useState(1);
  const [fundsSize, setFundsSize] = React.useState(10);

  // These queries start together and paginate independently.
  const userQuery = useQuery({
    queryKey: ["admin", "users", userId, "detail"],
    queryFn: () => usersApi.detail(userId),
  });
  const assetsQuery = useQuery({
    queryKey: ["admin", "users", userId, "holdings", assetsPage, assetsSize],
    queryFn: () =>
      usersApi.holdings(userId, { page: assetsPage, limit: assetsSize }),
    placeholderData: keepPreviousData,
  });
  const wishesQuery = useQuery({
    queryKey: ["admin", "users", userId, "wishes", wishesPage, wishesSize],
    queryFn: () =>
      usersApi.wishes(userId, { page: wishesPage, limit: wishesSize }),
    placeholderData: keepPreviousData,
  });
  const fundsQuery = useQuery({
    queryKey: ["admin", "users", userId, "funds", fundsPage, fundsSize],
    queryFn: () =>
      usersApi.funds(userId, { page: fundsPage, limit: fundsSize }),
    placeholderData: keepPreviousData,
  });

  const assetColumns = React.useMemo<ColumnDef<UserHolding>[]>(
    () => [
      { accessorKey: "symbol", header: "Asset" },
      { accessorKey: "subtitle", header: "Name" },
      {
        accessorKey: "quantity",
        header: "Quantity",
        cell: ({ row }) => number.format(row.original.quantity ?? 0),
      },
      {
        accessorKey: "valueUsd",
        header: "Current value",
        cell: ({ row }) => currency.format(row.original.valueUsd),
      },
      {
        accessorKey: "fundingEnabled",
        header: "Funding",
        cell: ({ row }) => (
          <Badge variant={row.original.fundingEnabled ? "success" : "outline"}>
            {row.original.fundingEnabled ? "Enabled" : "Disabled"}
          </Badge>
        ),
      },
    ],
    []
  );

  const wishColumns = React.useMemo<ColumnDef<UserWish>[]>(
    () => [
      { accessorKey: "title", header: "Wish" },
      { accessorKey: "category", header: "Category" },
      {
        accessorKey: "price",
        header: "Target",
        cell: ({ row }) => currency.format(row.original.price),
      },
      {
        accessorKey: "saved",
        header: "Saved",
        cell: ({ row }) => currency.format(row.original.saved),
      },
      {
        id: "funds",
        header: "Linked funds",
        cell: ({ row }) => row.original.wishFunds.length,
      },
    ],
    []
  );

  const fundColumns = React.useMemo<ColumnDef<UserFund>[]>(
    () => [
      { accessorKey: "name", header: "Fund" },
      {
        id: "worth",
        header: "Total worth",
        cell: ({ row }) => (
          <span className="font-satoshi font-bold">
            {currency.format(row.original.totalWorth.usd)}
          </span>
        ),
      },
      {
        id: "assets",
        header: "Assets",
        cell: ({ row }) => row.original.fundAssets.length,
      },
      {
        id: "wishes",
        header: "Wishes",
        cell: ({ row }) => row.original.wishFunds.length,
      },
      {
        id: "asOf",
        header: "Valued on",
        cell: ({ row }) => row.original.totalWorth.asOf ?? "—",
      },
    ],
    []
  );

  const user = userQuery.data;
  const holdings =
    assetsQuery.data?.items.map((item) => ({ ...item, id: item.symbol })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => router.push("/dashboard/users")}
        className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to users
      </button>

      <header className="relative overflow-hidden rounded-3xl border bg-card p-6">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-[radial-gradient(circle_at_center,var(--color-primary)_0,transparent_68%)] opacity-10" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="size-14 rounded-2xl border bg-muted">
              {user?.avatarUrl ? (
                <AvatarImage src={user.avatarUrl} alt="" />
              ) : null}
              <AvatarFallback className="rounded-2xl">
                <UserRound className="size-6 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h1 className="admin-page-title">
                  {user?.name?.trim() ||
                    user?.deviceName?.trim() ||
                    (userQuery.isLoading ? "Loading…" : "Unnamed user")}
                </h1>
                {user?.isPremium ? (
                  <Badge variant="success">
                    <Crown className="mr-1 size-3" /> Premium
                  </Badge>
                ) : null}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-4" />
                {user?.email?.trim() || user?.deviceOs?.trim() || "—"}
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{user?.role ?? "—"}</Badge>
                <span>
                  Joined{" "}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "—"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{user?.id ?? userId}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
            {[
              ["Assets", user?._count?.assets ?? 0],
              ["Wishes", user?._count?.wishes ?? 0],
              ["Funds", user?._count?.funds ?? 0],
            ].map(([label, value]) => (
              <div key={label} className="bg-card px-5 py-3 text-center">
                <div className="font-satoshi text-lg font-bold">{value}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <ResourceTable
        title="Asset holdings"
        description="Current assets owned by this user."
        data={holdings}
        columns={assetColumns as ColumnDef<unknown>[]}
        loading={assetsQuery.isLoading || assetsQuery.isFetching}
        page={assetsPage}
        pageSize={assetsSize}
        total={assetsQuery.data?.total ?? 0}
        totalPages={assetsQuery.data?.totalPages ?? 1}
        onPageChange={setAssetsPage}
        onPageSizeChange={(size) => {
          setAssetsSize(size);
          setAssetsPage(1);
        }}
      />

      <ResourceTable
        title="Wishes"
        description="Goals and the funds linked to them."
        data={wishesQuery.data?.items ?? []}
        columns={wishColumns as ColumnDef<unknown>[]}
        loading={wishesQuery.isLoading || wishesQuery.isFetching}
        page={wishesPage}
        pageSize={wishesSize}
        total={wishesQuery.data?.total ?? 0}
        totalPages={wishesQuery.data?.totalPages ?? 1}
        onPageChange={setWishesPage}
        onPageSizeChange={(size) => {
          setWishesSize(size);
          setWishesPage(1);
        }}
      />

      <ResourceTable
        title="Funds and current worth"
        description="Loading this table recalculates today’s worth and stores it in fund history."
        data={fundsQuery.data?.items ?? []}
        columns={fundColumns as ColumnDef<unknown>[]}
        loading={fundsQuery.isLoading || fundsQuery.isFetching}
        page={fundsPage}
        pageSize={fundsSize}
        total={fundsQuery.data?.total ?? 0}
        totalPages={fundsQuery.data?.totalPages ?? 1}
        onPageChange={setFundsPage}
        onPageSizeChange={(size) => {
          setFundsSize(size);
          setFundsPage(1);
        }}
      />
    </div>
  );
}
