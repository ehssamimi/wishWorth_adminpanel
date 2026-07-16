import { api } from "@/lib/api";
import type {
  BaseDataApiEndpoints,
  BaseDataField,
  BaseDataRecord,
  PagedResult,
} from "@/models/base-data";

/**
 * Generic client for schema-driven base-data endpoints.
 *
 * Payload encoding is derived from the schema: when it contains `file`
 * fields the create/update calls send multipart/form-data (text values +
 * File objects); otherwise plain JSON. File fields upload under
 * `field.uploadKey ?? field.key`.
 */
export function createBaseDataApi(
  endpoints: BaseDataApiEndpoints,
  schema: BaseDataField[]
) {
  const hasFiles = schema.some((f) => f.type === "file");

  const toBody = (values: Record<string, unknown>): FormData | unknown => {
    if (!hasFiles) return values;
    const form = new FormData();
    for (const field of schema) {
      const value = values[field.key];
      if (value === undefined || value === null) continue;
      if (field.type === "file") {
        // Only send a File the user just picked; existing URL strings stay
        // server-side untouched.
        if (value instanceof File) {
          form.append(field.uploadKey ?? field.key, value);
        }
      } else {
        form.append(field.key, String(value));
      }
    }
    return form;
  };

  return {
    list: async (params: {
      page: number;
      limit: number;
      search?: string;
    }): Promise<PagedResult<BaseDataRecord>> => {
      const qs = new URLSearchParams({
        page: String(params.page),
        limit: String(params.limit),
      });
      if (params.search?.trim()) qs.set("search", params.search.trim());
      return api.get<PagedResult<BaseDataRecord>>(
        `${endpoints.list}?${qs.toString()}`
      );
    },

    create: async (values: Record<string, unknown>): Promise<BaseDataRecord> =>
      api.post<BaseDataRecord>(endpoints.create, toBody(values)),

    update: async (
      id: string,
      values: Record<string, unknown>
    ): Promise<BaseDataRecord> => {
      const url = `${endpoints.update}/${encodeURIComponent(id)}`;
      const body = toBody(values);
      return endpoints.updateMethod === "patch"
        ? api.patch<BaseDataRecord>(url, body)
        : api.put<BaseDataRecord>(url, body);
    },

    remove: async (id: string): Promise<{ success: boolean; id: string }> =>
      api.delete<{ success: boolean; id: string }>(
        `${endpoints.delete}/${encodeURIComponent(id)}`
      ),
  };
}
