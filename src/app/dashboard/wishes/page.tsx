"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { WishModal } from "@/components/wish-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HeaderActionButton } from "@/components/header-action-button";
import { Badge } from "@/components/ui/badge";
import { getApiErrorMessage, wishesApi } from "@/lib/api";
import type { AdminWish, CreateWishPayload } from "@/models/wish";

const WISHES_QUERY_KEY = ["admin", "wishes"] as const;

export default function WishesPage() {
  const queryClient = useQueryClient();

  const { data: wishes = [], isLoading } = useQuery({
    queryKey: WISHES_QUERY_KEY,
    queryFn: wishesApi.list,
  });

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminWish | null>(null);
  const [deleting, setDeleting] = React.useState<AdminWish | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: WISHES_QUERY_KEY });

  const saveMutation = useMutation({
    mutationFn: async (payload: CreateWishPayload) => {
      if (editing) {
        const { userId: _userId, ...rest } = payload;
        void _userId;
        return wishesApi.update(editing.userId, editing.id, rest);
      }
      return wishesApi.create(payload);
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: async (w: AdminWish) => wishesApi.remove(w.userId, w.id),
    onSuccess: () => {
      invalidate();
      toast.success("Wish deleted");
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (wish: AdminWish) => {
    setEditing(wish);
    setModalOpen(true);
  };

  const columns = React.useMemo<ColumnDef<AdminWish>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <span className="font-satoshi text-sm font-bold text-foreground">
            {row.original.title}
          </span>
        ),
      },
      {
        id: "user",
        header: "User",
        cell: ({ row }) => row.original.user?.name ?? row.original.userId,
      },
      { accessorKey: "category", header: "Category" },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.price?.toLocaleString()}
          </span>
        ),
      },
      {
        id: "urls",
        header: "Links",
        cell: ({ row }) => {
          const urls = row.original.urls ?? [];
          if (urls.length === 0)
            return <span className="text-muted-foreground">—</span>;
          return (
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{urls.length}</Badge>
              <a
                href={urls[0]}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
              >
                <ExternalLink className="size-3" />
                open
              </a>
            </div>
          );
        },
      },
      {
        id: "funds",
        header: "Funds",
        cell: ({ row }) => row.original.wishFunds?.length ?? 0,
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEdit(row.original)}
              className="flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-muted hover:text-gray-900"
              aria-label={`Edit ${row.original.title}`}
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(row.original)}
              className="flex size-8 items-center justify-center rounded-md text-error-600 transition-colors hover:bg-error-100/80"
              aria-label={`Delete ${row.original.title}`}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="admin-page-title">Wishes</h1>
          <p className="text-sm text-muted-foreground">
            All wishes and their reference links.
          </p>
        </div>
        <HeaderActionButton
          type="button"
          variant="primary"
          onClick={openAdd}
          className="gap-2"
        >
          <Plus className="size-4" />
          Add Wish
        </HeaderActionButton>
      </div>

      <DataTable
        data={wishes}
        columns={columns as unknown as ColumnDef<unknown>[]}
        schema={null}
        isLoading={isLoading}
        isUpdating={saveMutation.isPending || deleteMutation.isPending}
      />

      <WishModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        editingWish={editing}
        onSubmit={async (payload) => {
          await saveMutation.mutateAsync(payload);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete wish?"
        description={
          deleting ? `This will permanently remove "${deleting.title}".` : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={async () => {
          if (deleting) await deleteMutation.mutateAsync(deleting);
          setDeleting(null);
        }}
      />
    </div>
  );
}
