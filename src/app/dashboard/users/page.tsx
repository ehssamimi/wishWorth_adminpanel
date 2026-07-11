"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { usersApi } from "@/lib/api";
import type { AdminUser } from "@/models/admin-user";

const USERS_QUERY_KEY = ["admin", "users"] as const;

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export default function UsersPage() {
  const { data: users = [], isLoading } = useQuery({
    queryKey: USERS_QUERY_KEY,
    queryFn: usersApi.list,
  });

  const columns = React.useMemo<ColumnDef<AdminUser>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="font-satoshi text-sm font-bold text-foreground">
            {row.original.name}
          </span>
        ),
      },
      { accessorKey: "email", header: "Email" },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
          <Badge
            variant={row.original.role === "ADMIN" ? "default" : "secondary"}
          >
            {row.original.role}
          </Badge>
        ),
      },
      {
        accessorKey: "isPremium",
        header: "Premium",
        cell: ({ row }) => (
          <Badge variant={row.original.isPremium ? "success" : "outline"}>
            {row.original.isPremium ? "Premium" : "Free"}
          </Badge>
        ),
      },
      {
        id: "wishes",
        header: "Wishes",
        cell: ({ row }) => row.original._count?.wishes ?? 0,
      },
      {
        id: "assets",
        header: "Assets",
        cell: ({ row }) => row.original._count?.assets ?? 0,
      },
      {
        id: "funds",
        header: "Funds",
        cell: ({ row }) => row.original._count?.funds ?? 0,
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="admin-page-title">Users</h1>
        <p className="text-sm text-muted-foreground">
          All registered WishWorth users.
        </p>
      </div>

      <DataTable
        data={users}
        columns={columns as unknown as ColumnDef<unknown>[]}
        schema={null}
        isLoading={isLoading}
      />
    </div>
  );
}
