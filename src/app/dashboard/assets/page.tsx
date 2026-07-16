"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { AssetModal } from "@/components/asset-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HeaderActionButton } from "@/components/header-action-button";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/search-input";
import { assetsApi, getApiErrorMessage, marketDataApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AssetCatalog, CreateAssetPayload } from "@/models/asset";

const ASSETS_QUERY_KEY = ["admin", "assets"] as const;

function fmt(value: number | undefined | null, maxDigits = 2): string {
  const n = value ?? 0;
  const digits = n !== 0 && Math.abs(n) < 1 ? 6 : maxDigits;
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export default function AssetsPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [search, setSearch] = React.useState("");

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [...ASSETS_QUERY_KEY, "paged", page, pageSize, search],
    queryFn: () => assetsApi.listPaged({ page, limit: pageSize, search }),
    placeholderData: keepPreviousData,
  });
  const assets = data?.items ?? [];

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AssetCatalog | null>(null);
  const [deleting, setDeleting] = React.useState<AssetCatalog | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ASSETS_QUERY_KEY });

  /**
   * Save from the modal. On edit, a changed Priority goes through the
   * dedicated reorder endpoint (renumbers the whole catalog around it)
   * instead of a plain sortOrder write.
   */
  const saveMutation = useMutation({
    mutationFn: async (payload: CreateAssetPayload) => {
      if (!editing) return assetsApi.create(payload);
      const { sortOrder, ...rest } = payload;
      const updated = await assetsApi.update(editing.id, rest);
      if (
        sortOrder !== undefined &&
        sortOrder >= 1 &&
        sortOrder !== editing.sortOrder
      ) {
        return assetsApi.setPriority(editing.id, sortOrder);
      }
      return updated;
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

  /** Pull fresh prices from BrsApi; today's history snapshot is replaced. */
  const refreshMutation = useMutation({
    mutationFn: marketDataApi.refresh,
    onSuccess: (summary) => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["admin", "market-history"] });
      toast.success(
        `Prices updated — ${summary.updated} refreshed, ${summary.created} new assets, ` +
          `USD = ${summary.usdToman.toLocaleString()} Toman`
      );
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
          <div className="flex flex-col">
            <span className="font-satoshi text-sm font-bold text-foreground">
              {row.original.symbol}
            </span>
            <span className="text-xs text-muted-foreground">
              {row.original.nameEn}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "kind",
        header: "Kind",
        cell: ({ row }) => (
          <span className="text-sm capitalize">{row.original.kind}</span>
        ),
      },
      {
        accessorKey: "priceUsd",
        header: "Price (USD)",
        cell: ({ row }) => (
          <span className="tabular-nums">${fmt(row.original.priceUsd)}</span>
        ),
      },
      {
        accessorKey: "priceToman",
        header: "Price (Toman)",
        cell: ({ row }) => (
          <span className="tabular-nums">{fmt(row.original.priceToman)}</span>
        ),
      },
      {
        accessorKey: "priceTry",
        header: "Price (Lira)",
        cell: ({ row }) => (
          <span className="tabular-nums">₺{fmt(row.original.priceTry)}</span>
        ),
      },
      {
        accessorKey: "changePercent",
        header: "24h %",
        cell: ({ row }) => {
          const v = row.original.changePercent ?? 0;
          return (
            <span
              className={cn(
                "tabular-nums text-sm font-medium",
                v > 0 && "text-emerald-600",
                v < 0 && "text-error-600"
              )}
            >
              {v > 0 ? "+" : ""}
              {v.toLocaleString(undefined, { maximumFractionDigits: 2 })}%
            </span>
          );
        },
      },
      {
        accessorKey: "lastPricedAt",
        header: "Last priced",
        cell: ({ row }) =>
          row.original.lastPricedAt ? (
            <span className="text-xs text-muted-foreground">
              {format(new Date(row.original.lastPricedAt), "PP p")}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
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
              className="flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-muted hover:text-gray-900 dark:hover:text-foreground"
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
            Manage the asset catalog shown across the app. Priority 1 is shown
            first — changing one asset&apos;s priority reorders the rest.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <HeaderActionButton
            type="button"
            variant="neutral"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            className="gap-2"
          >
            <RefreshCw
              className={cn(
                "size-4",
                refreshMutation.isPending && "animate-spin"
              )}
            />
            {refreshMutation.isPending ? "Updating…" : "Update Prices"}
          </HeaderActionButton>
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
      </div>

      <div className="max-w-sm">
        <SearchInput
          placeholder="Fuzzy search — try BILINONS_NETWKR…"
          isLoading={isFetching}
          onSearch={(q) => {
            setSearch(q);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        data={assets}
        columns={columns as unknown as ColumnDef<unknown>[]}
        schema={null}
        isLoading={isLoading}
        searchable={false}
        exportFileName="asset-catalog"
        serverPagination
        totalPages={data?.totalPages}
        totalItemCount={data?.total}
        currentPage={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        isUpdating={
          saveMutation.isPending ||
          deleteMutation.isPending ||
          refreshMutation.isPending
        }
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
