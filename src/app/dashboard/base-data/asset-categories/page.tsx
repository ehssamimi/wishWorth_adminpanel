"use client";

import { BaseDataManager } from "@/components/base-data-manager";
import type { BaseDataConfig } from "@/models/base-data";

/**
 * Asset Categories — first consumer of the generic BaseDataManager.
 *
 * Any future base-data table (Currencies, Countries, Tags, ...) is a copy of
 * this file with a different config object.
 */
const assetCategoriesConfig: BaseDataConfig = {
  title: "Asset Categories",
  description:
    "Dynamic asset kinds (Crypto, Fiat, …) used across the catalog. " +
    "Renaming a category re-syncs its linked assets automatically.",
  entityName: "category",
  apiEndpoints: {
    list: "/admin/asset-kinds",
    create: "/admin/asset-kinds",
    update: "/admin/asset-kinds",
    delete: "/admin/asset-kinds",
    updateMethod: "put",
  },
  schema: [
    {
      key: "name",
      label: "Name",
      type: "text",
      showInTable: true,
      required: true,
      placeholder: "e.g. Crypto",
    },
    {
      key: "imageUrl",
      label: "Image",
      type: "file",
      showInTable: true,
      required: false,
      uploadKey: "image",
      helpText: "PNG, JPG, WEBP, GIF or SVG — max 5 MB.",
    },
  ],
  searchPlaceholder: "Search categories…",
  exportFileName: "asset-categories",
};

export default function AssetCategoriesPage() {
  return <BaseDataManager config={assetCategoriesConfig} />;
}
