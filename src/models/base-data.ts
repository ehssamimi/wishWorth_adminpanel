/**
 * Schema-driven "Base Data" manager types. A page for any reference table
 * (asset categories, currencies, countries, tags, ...) is just a
 * BaseDataConfig passed to <BaseDataManager />.
 */

/** A generic record returned by a base-data API. Must carry an id. */
export type BaseDataRecord = { id: string } & Record<string, unknown>;

/** Paginated envelope shared by the backend list endpoints. */
export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type BaseDataFieldType = "text" | "number" | "boolean" | "file";

/** One field of the data model — drives both the table and the form. */
export interface BaseDataField {
  /** Property name on the API record (e.g. "name", "imageUrl"). */
  key: string;
  /** Human label used for the table header and the form field. */
  label: string;
  type: BaseDataFieldType;
  /** Render this field as a table column. */
  showInTable?: boolean;
  /** Required in the create/edit form. */
  required?: boolean;
  /** Placeholder for text/number inputs. */
  placeholder?: string;
  /**
   * For `file` fields: the multipart field name the API expects for the
   * upload (defaults to the field key). The record property (`key`) holds
   * the stored public URL for rendering.
   */
  uploadKey?: string;
  /** Optional hint rendered under the form input. */
  helpText?: string;
}

export interface BaseDataApiEndpoints {
  /** GET — list endpoint; `?page&limit&search` are appended. */
  list: string;
  /** POST — create endpoint. */
  create: string;
  /** Update endpoint; `:id` is appended. */
  update: string;
  /** DELETE endpoint; `:id` is appended. */
  delete: string;
  /** HTTP verb for updates (default "put"). */
  updateMethod?: "put" | "patch";
}

export interface BaseDataConfig {
  /** Page title, e.g. "Asset Categories". */
  title: string;
  /** Optional sub-title line under the page title. */
  description?: string;
  apiEndpoints: BaseDataApiEndpoints;
  /** Data model — drives table columns and the create/edit form. */
  schema: BaseDataField[];
  /** Noun for dialogs/toasts (default: lowercased title, e.g. "category"). */
  entityName?: string;
  /** Search input placeholder. */
  searchPlaceholder?: string;
  /** Filename for the table's CSV export (default derived from title). */
  exportFileName?: string;
}
