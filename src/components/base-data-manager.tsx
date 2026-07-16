"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { IconLoader } from "@tabler/icons-react";
import { ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { SearchInput } from "@/components/search-input";
import { HeaderActionButton } from "@/components/header-action-button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { createBaseDataApi } from "@/lib/base-data-api";
import { getApiErrorMessage } from "@/lib/api";
import type {
  BaseDataConfig,
  BaseDataField,
  BaseDataRecord,
} from "@/models/base-data";

/**
 * Schema-driven CRUD page for reference ("base data") tables.
 *
 * Fully generic: pass a BaseDataConfig (title, apiEndpoints, schema) and it
 * renders the table (server pagination + search), the create/edit modal and
 * delete confirmation — including multipart image upload for `file` fields.
 *
 * Example:
 * ```tsx
 * <BaseDataManager
 *   config={{
 *     title: "Asset Categories",
 *     apiEndpoints: { list: "/admin/asset-kinds", create: "/admin/asset-kinds",
 *                     update: "/admin/asset-kinds", delete: "/admin/asset-kinds" },
 *     schema: [
 *       { key: "name", label: "Name", type: "text", showInTable: true, required: true },
 *       { key: "imageUrl", label: "Image", type: "file", showInTable: true, uploadKey: "image" },
 *     ],
 *   }}
 * />
 * ```
 */
export function BaseDataManager({ config }: { config: BaseDataConfig }) {
  const { title, description, schema, apiEndpoints } = config;
  const entityName =
    config.entityName ?? title.replace(/s$/i, "").toLowerCase();
  const queryClient = useQueryClient();

  const dataApi = React.useMemo(
    () => createBaseDataApi(apiEndpoints, schema),
    [apiEndpoints, schema]
  );

  const queryKey = React.useMemo(
    () => ["base-data", apiEndpoints.list] as const,
    [apiEndpoints.list]
  );

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [search, setSearch] = React.useState("");

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [...queryKey, page, pageSize, search],
    queryFn: () => dataApi.list({ page, limit: pageSize, search }),
    placeholderData: keepPreviousData,
  });
  const rows = data?.items ?? [];

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BaseDataRecord | null>(null);
  const [deleting, setDeleting] = React.useState<BaseDataRecord | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const saveMutation = useMutation({
    mutationFn: async (values: Record<string, unknown>) =>
      editing ? dataApi.update(editing.id, values) : dataApi.create(values),
    onSuccess: () => {
      invalidate();
      toast.success(editing ? `${title} updated` : `${title} created`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => dataApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success(`Deleted`);
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });

  const columns = React.useMemo<ColumnDef<BaseDataRecord>[]>(() => {
    const fieldColumns = schema
      .filter((f) => f.showInTable)
      .map<ColumnDef<BaseDataRecord>>((field) => ({
        accessorKey: field.key,
        header: field.label,
        cell: ({ row }) => (
          <FieldCell field={field} value={row.original[field.key]} />
        ),
      }));
    return [
      ...fieldColumns,
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(row.original);
                setModalOpen(true);
              }}
              className="flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-muted hover:text-gray-900 dark:hover:text-foreground"
              aria-label="Edit"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(row.original)}
              className="flex size-8 items-center justify-center rounded-md text-error-600 transition-colors hover:bg-error-100/80"
              aria-label="Delete"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ),
      },
    ];
  }, [schema]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="admin-page-title">{title}</h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <HeaderActionButton
          type="button"
          variant="primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="size-4" />
          Add {entityName}
        </HeaderActionButton>
      </div>

      <div className="max-w-sm">
        <SearchInput
          placeholder={config.searchPlaceholder ?? `Search ${title}…`}
          isLoading={isFetching}
          onSearch={(q) => {
            setSearch(q);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        data={rows}
        columns={columns as unknown as ColumnDef<unknown>[]}
        schema={null}
        isLoading={isLoading}
        searchable={false}
        exportFileName={
          config.exportFileName ?? title.toLowerCase().replace(/\s+/g, "-")
        }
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
        isUpdating={saveMutation.isPending || deleteMutation.isPending}
      />

      <BaseDataFormModal
        title={title}
        entityName={entityName}
        schema={schema}
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        editing={editing}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={`Delete ${entityName}?`}
        description={
          deleting
            ? `This will permanently remove "${labelOf(deleting, schema)}".`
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

/** First text field's value — used to name the record in dialogs. */
function labelOf(record: BaseDataRecord, schema: BaseDataField[]): string {
  const textField = schema.find((f) => f.type === "text");
  const value = textField ? record[textField.key] : undefined;
  return typeof value === "string" && value ? value : record.id;
}

/** One table cell, rendered by field type. */
function FieldCell({ field, value }: { field: BaseDataField; value: unknown }) {
  if (field.type === "file") {
    const url = typeof value === "string" ? value : "";
    return url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={field.label}
        className="size-10 rounded-md border border-border object-cover"
      />
    ) : (
      <span className="flex size-10 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
        <ImageIcon className="size-4" />
      </span>
    );
  }
  if (field.type === "boolean") {
    return <span className="text-sm">{value ? "Yes" : "No"}</span>;
  }
  return (
    <span className="text-sm">
      {value === null || value === undefined ? "—" : String(value)}
    </span>
  );
}

/* ─── Schema-driven create/edit modal ──────────────────────────────────── */

interface BaseDataFormModalProps {
  title: string;
  entityName: string;
  schema: BaseDataField[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editing: BaseDataRecord | null;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
}

function BaseDataFormModal({
  title,
  entityName,
  schema,
  isOpen,
  onOpenChange,
  editing,
  onSubmit,
}: BaseDataFormModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [values, setValues] = React.useState<Record<string, unknown>>({});
  // Object URLs for freshly picked files, keyed by field key.
  const [previews, setPreviews] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!isOpen) return;
    const initial: Record<string, unknown> = {};
    for (const field of schema) {
      if (field.type === "file") {
        initial[field.key] = null; // a File only when the user picks one
      } else if (editing) {
        initial[field.key] = editing[field.key] ?? "";
      } else {
        initial[field.key] = field.type === "boolean" ? true : "";
      }
    }
    setValues(initial);
    setPreviews({});
  }, [isOpen, editing, schema]);

  // Release object URLs when the modal closes.
  React.useEffect(() => {
    if (isOpen) return;
    Object.values(previews).forEach((url) => URL.revokeObjectURL(url));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const setValue = (key: string, value: unknown) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleFile = (field: BaseDataField, file: File | null) => {
    setValue(field.key, file);
    setPreviews((prev) => {
      if (prev[field.key]) URL.revokeObjectURL(prev[field.key]);
      const next = { ...prev };
      if (file) next[field.key] = URL.createObjectURL(file);
      else delete next[field.key];
      return next;
    });
  };

  const handleSubmit = async () => {
    for (const field of schema) {
      if (!field.required) continue;
      const value = values[field.key];
      const missing =
        field.type === "file"
          ? !(value instanceof File) && !(editing && editing[field.key])
          : value === "" || value === null || value === undefined;
      if (missing) {
        toast.error(`${field.label} is required`);
        return;
      }
    }
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch (e) {
      toast.error(getApiErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? `Edit ${entityName}` : `Add ${entityName}`}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? `Update this ${entityName} of ${title}.`
              : `Create a new ${entityName} in ${title}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {schema.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <Label htmlFor={`bd-${field.key}`}>
                {field.label}
                {field.required ? (
                  <span className="text-error-600"> *</span>
                ) : null}
              </Label>

              {field.type === "file" ? (
                <FileField
                  field={field}
                  preview={
                    previews[field.key] ??
                    (editing && typeof editing[field.key] === "string"
                      ? (editing[field.key] as string)
                      : "")
                  }
                  onPick={(file) => handleFile(field, file)}
                />
              ) : field.type === "boolean" ? (
                <Switch
                  id={`bd-${field.key}`}
                  checked={!!values[field.key]}
                  onCheckedChange={(checked) => setValue(field.key, checked)}
                />
              ) : (
                <Input
                  id={`bd-${field.key}`}
                  type={field.type === "number" ? "number" : "text"}
                  placeholder={field.placeholder}
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => setValue(field.key, e.target.value)}
                />
              )}

              {field.helpText ? (
                <p className="text-xs text-muted-foreground">
                  {field.helpText}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <IconLoader className="size-4 animate-spin" />
                Saving…
              </>
            ) : editing ? (
              "Save changes"
            ) : (
              "Create"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** File input with image preview (existing URL or freshly picked file). */
function FileField({
  field,
  preview,
  onPick,
}: {
  field: BaseDataField;
  preview: string;
  onPick: (file: File | null) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt={field.label}
          className="size-14 rounded-md border border-border object-cover"
        />
      ) : (
        <span className="flex size-14 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
          <ImageIcon className="size-5" />
        </span>
      )}
      <div className="flex flex-col gap-1">
        <input
          ref={inputRef}
          id={`bd-${field.key}`}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          Choose image…
        </Button>
        {preview ? (
          <button
            type="button"
            className="text-left text-xs text-muted-foreground underline-offset-2 hover:underline"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = "";
              onPick(null);
            }}
          >
            Remove selection
          </button>
        ) : null}
      </div>
    </div>
  );
}
