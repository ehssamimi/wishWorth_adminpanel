"use client";

import * as React from "react";
import { IconLoader } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assetKindsApi } from "@/lib/api";
import type { AssetCatalog, CreateAssetPayload } from "@/models/asset";

interface AssetModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set, the modal edits this asset; otherwise it creates a new one. */
  editingAsset: AssetCatalog | null;
  onSubmit: (data: CreateAssetPayload) => Promise<void>;
}

type FormState = {
  symbol: string;
  kind: string;
  assetKindId: string;
  unitPrice: string;
  nameEn: string;
  nameFa: string;
  nameTr: string;
  nameAr: string;
  iconUrl: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY: FormState = {
  symbol: "",
  kind: "",
  assetKindId: "",
  unitPrice: "0",
  nameEn: "",
  nameFa: "",
  nameTr: "",
  nameAr: "",
  iconUrl: "",
  sortOrder: "0",
  isActive: true,
};

export function AssetModal({
  isOpen,
  onOpenChange,
  editingAsset,
  onSubmit,
}: AssetModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const {
    data: assetKinds = [],
    isLoading: kindsLoading,
    isError: kindsError,
  } = useQuery({
    queryKey: ["admin", "asset-kinds", "all"],
    queryFn: assetKindsApi.listAll,
    enabled: isOpen,
  });

  React.useEffect(() => {
    if (!isOpen) return;
    if (editingAsset) {
      setForm({
        symbol: editingAsset.symbol,
        kind: editingAsset.kind || "",
        assetKindId: editingAsset.assetKindId || "",
        unitPrice: String(editingAsset.unitPrice ?? 0),
        nameEn: editingAsset.nameEn,
        nameFa: editingAsset.nameFa,
        nameTr: editingAsset.nameTr,
        nameAr: editingAsset.nameAr,
        iconUrl: editingAsset.iconUrl ?? "",
        sortOrder: String(editingAsset.sortOrder ?? 0),
        isActive: editingAsset.isActive,
      });
    } else {
      setForm(EMPTY);
    }
  }, [isOpen, editingAsset]);

  React.useEffect(() => {
    if (!isOpen || assetKinds.length === 0 || form.assetKindId) return;
    const matchingKind = editingAsset
      ? assetKinds.find(
          (category) =>
            category.name.toLowerCase() === editingAsset.kind.toLowerCase()
        )
      : assetKinds[0];
    if (matchingKind) {
      setForm((previous) => ({
        ...previous,
        assetKindId: matchingKind.id,
        kind: matchingKind.name.toLowerCase(),
      }));
    }
  }, [assetKinds, editingAsset, form.assetKindId, isOpen]);

  const isEditing = !!editingAsset;

  const set = (key: keyof FormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !form.symbol.trim() ||
      !form.assetKindId ||
      !form.nameEn.trim() ||
      !form.nameFa.trim() ||
      !form.nameTr.trim() ||
      !form.nameAr.trim()
    ) {
      toast.error("Category, symbol, and all four names are required.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({
        symbol: form.symbol.trim().toUpperCase(),
        kind: form.kind,
        assetKindId: form.assetKindId,
        unitPrice: Number.isFinite(Number(form.unitPrice))
          ? Number(form.unitPrice)
          : 0,
        nameEn: form.nameEn.trim(),
        nameFa: form.nameFa.trim(),
        nameTr: form.nameTr.trim(),
        nameAr: form.nameAr.trim(),
        iconUrl: form.iconUrl.trim(),
        sortOrder: Number.isFinite(Number(form.sortOrder))
          ? Number(form.sortOrder)
          : 0,
        isActive: form.isActive,
      });
      toast.success(isEditing ? "Asset updated" : "Asset created");
      onOpenChange(false);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Failed to save asset";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Asset" : "Add Asset"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the asset details below."
              : "Create a new asset for the catalog."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                value={form.symbol}
                onChange={(e) => set("symbol", e.target.value)}
                placeholder="BTC"
                autoCapitalize="characters"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kind">Kind</Label>
              <Select
                value={form.assetKindId}
                onValueChange={(id) => {
                  const category = assetKinds.find((item) => item.id === id);
                  setForm((previous) => ({
                    ...previous,
                    assetKindId: id,
                    kind: category?.name.toLowerCase() ?? previous.kind,
                  }));
                }}
                disabled={kindsLoading || assetKinds.length === 0}
                required
              >
                <SelectTrigger id="kind">
                  <SelectValue
                    placeholder={
                      kindsLoading ? "Loading categories…" : "Select category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {assetKinds.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {kindsError ? (
                <p className="text-xs text-error-600">
                  Categories could not be loaded. Close the form and try again.
                </p>
              ) : assetKinds.length === 0 && !kindsLoading ? (
                <p className="text-xs text-muted-foreground">
                  Create an asset category in Base Data before saving an asset.
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="unitPrice">Unit price (USD)</Label>
              <Input
                id="unitPrice"
                type="number"
                step="any"
                value={form.unitPrice}
                onChange={(e) => set("unitPrice", e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nameEn">Name (English)</Label>
              <Input
                id="nameEn"
                value={form.nameEn}
                onChange={(e) => set("nameEn", e.target.value)}
                placeholder="Bitcoin"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameFa">Name (Persian)</Label>
              <Input
                id="nameFa"
                dir="rtl"
                value={form.nameFa}
                onChange={(e) => set("nameFa", e.target.value)}
                placeholder="بیت‌کوین"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameTr">Name (Turkish)</Label>
              <Input
                id="nameTr"
                value={form.nameTr}
                onChange={(e) => set("nameTr", e.target.value)}
                placeholder="Bitcoin"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameAr">Name (Arabic)</Label>
              <Input
                id="nameAr"
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => set("nameAr", e.target.value)}
                placeholder="بيتكوين"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sortOrder">Priority</Label>
              <Input
                id="sortOrder"
                type="number"
                min={1}
                value={form.sortOrder}
                onChange={(e) => set("sortOrder", e.target.value)}
                placeholder="1"
              />
              <p className="text-xs text-muted-foreground">
                1 = shown first. Changing it reorders all other assets.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
              <Label htmlFor="isActive" className="cursor-pointer">
                Active
              </Label>
              <Switch
                id="isActive"
                checked={form.isActive}
                onCheckedChange={(v) => set("isActive", v)}
              />
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <IconLoader className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Adding..."}
                </>
              ) : isEditing ? (
                "Update Asset"
              ) : (
                "Add Asset"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AssetModal;
