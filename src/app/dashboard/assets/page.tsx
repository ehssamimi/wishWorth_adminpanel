"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { AssetModal } from "@/components/asset-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HeaderActionButton } from "@/components/header-action-button";
import { Badge } from "@/components/ui/badge";
import { assetsApi, getApiErrorMessage } from "@/lib/api";
import type { AssetCatalog, CreateAssetPayload } from "@/models/asset";

const ASSETS_QUERY_KEY = ["admin", "assets"] as const;

export default function AssetsPage() {
  const queryClient = useQueryClient();

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ASSETS_QUERY_KEY,
    queryFn: assetsApi.list,
  });

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AssetCatalog | null>(null);
  const [deleting, setDeleting] = React.useState<AssetCatalog | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ASSETS_QUERY_KEY });

  const saveMutation = useMutation({
    mutationFn: async (payload: CreateAssetPayload) => {
      if (editing) return assetsApi.update(editing.id, payload);
      return assetsApi.create(payload);
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => assetsApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Asset deleted");
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (asset: AssetCatalog) => {
    setEditing(asset);
    setModalOpen(true);
  };

  const columns = React.useMemo<ColumnDef<AssetCatalog>[]>(
    () => [
      {
        accessorKey: "symbol",
        header: "Symbol",
        cell: ({ row }) => (
          <span className="font-satoshi text-sm font-bold text-black">
            {row.original.symbol}
          </span>
        ),
      },
      {
        accessorKey: "kind",
        header: "Kind",
        cell: ({ row }) => (
          <Badge
            variant={row.original.kind === "crypto" ? "default" : "secondary"}
          >
            {row.original.kind}
          </Badge>
        ),
      },
      { accessorKey: "nameEn", header: "English" },
      {
        accessorKey: "nameFa",
        header: "Persian",
        cell: ({ row }) => <span dir="rtl">{row.original.nameFa}</span>,
      },
      { accessorKey: "nameTr", header: "Turkish" },
      {
        accessorKey: "nameAr",
        header: "Arabic",
        cell: ({ row }) => <span dir="rtl">{row.original.nameAr}</span>,
      },
      { accessorKey: "sortOrder", header: "Order" },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "success" : "canceled"}>
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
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
              aria-label={`Edit ${row.original.symbol}`}
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(row.original)}
              className="flex size-8 items-center justify-center rounded-md text-error-600 transition-colors hover:bg-error-100/80"
              aria-label={`Delete ${row.original.symbol}`}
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
          <h1 className="admin-page-title">Assets</h1>
          <p className="text-sm text-muted-foreground">
            Manage the asset catalog shown across the app.
          </p>
        </div>
        <HeaderActionButton
          type="button"
          variant="primary"
          onClick={openAdd}
          className="gap-2"
        >
          <Plus className="size-4" />
          Add Asset
        </HeaderActionButton>
      </div>

      <DataTable
        data={assets}
        columns={columns as unknown as ColumnDef<unknown>[]}
        schema={null}
        isLoading={isLoading}
        isUpdating={saveMutation.isPending || deleteMutation.isPending}
      />

      <AssetModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        editingAsset={editing}
        onSubmit={async (payload) => {
          await saveMutation.mutateAsync(payload);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete asset?"
        description={
          deleting
            ? `This will permanently remove ${deleting.nameEn} (${deleting.symbol}) from the catalog.`
            : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={async () => {
          if (deleting) await deleteMutation.mutateAsync(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
