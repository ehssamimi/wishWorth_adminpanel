"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage, usersApi } from "@/lib/api";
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

function displayName(user: AdminUser): string {
  return user.name?.trim() || user.deviceName?.trim() || "Unknown user";
}

function displayEmail(user: AdminUser): string {
  return user.email?.trim() || user.deviceOs?.trim() || "—";
}

export default function UsersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [deleting, setDeleting] = React.useState<AdminUser | null>(null);
  const { data, isLoading, isFetching } = useQuery({
    queryKey: [...USERS_QUERY_KEY, page, pageSize],
    queryFn: () => usersApi.listPaged({ page, limit: pageSize }),
    placeholderData: keepPreviousData,
  });
  const users = data?.items ?? [];

  const deleteMutation = useMutation({
    mutationFn: (user: AdminUser) => usersApi.remove(user.id),
    onSuccess: async () => {
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      toast.success("User deleted");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const columns = React.useMemo<ColumnDef<AdminUser>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => {
          const name = displayName(row.original);
          return (
            <div className="flex items-center gap-2.5">
              <Avatar className="size-8">
                {row.original.avatarUrl ? (
                  <AvatarImage src={row.original.avatarUrl} alt="" />
                ) : null}
                <AvatarFallback>
                  {name.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-satoshi text-sm font-bold text-foreground">
                {name}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => displayEmail(row.original),
      },
      {
        id: "device",
        header: "Device / OS",
        cell: ({ row }) =>
          row.original.isGuest ? row.original.deviceOs || "—" : "—",
      },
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
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setDeleting(row.original);
            }}
            className="flex size-8 items-center justify-center rounded-md text-error-600 transition-colors hover:bg-error-100/80"
            aria-label={`Delete ${displayName(row.original)}`}
          >
            <Trash2 className="size-4" />
          </button>
        ),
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
        isLoading={isLoading || isFetching}
        onRowClick={(row) =>
          router.push(`/dashboard/users/${(row as AdminUser).id}`)
        }
        serverPagination
        totalPages={data?.totalPages ?? 1}
        totalItemCount={data?.total ?? 0}
        currentPage={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        isUpdating={deleteMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete user?"
        description={
          deleting
            ? `This will permanently delete ${displayName(
                deleting
              )} and all of their assets, wishes, funds, and history.`
            : ""
        }
        confirmLabel="Yes, delete"
        cancelLabel="Cancel"
        onConfirm={async () => {
          if (!deleting) return;
          await deleteMutation.mutateAsync(deleting);
          setDeleting(null);
        }}
      />
    </div>
  );
}
