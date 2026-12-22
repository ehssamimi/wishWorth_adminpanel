"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/api-client";
import { backendApiBaseFromEnv } from "@/lib/backend-api-url";

type Release = {
  id: string;
  version: string;
  sizeBytes: number;
  active: boolean;
  createdAt: string;
};

const endpoint = "/admin/landing/android-releases";
const queryKey = ["landing-android-releases"];

function errorMessage(error: unknown) {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return "The change could not be saved. Refresh and try again.";
}

export default function AndroidReleasesPage() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<number | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const { data, isPending, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => (await apiClient.get<Release[]>(endpoint)).data,
  });

  const upload = useMutation({
    mutationFn: (body: FormData) =>
      apiClient.post(endpoint, body, {
        // Large APKs go straight to the API and bypass the Next.js proxy.
        baseURL: backendApiBaseFromEnv(),
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 10 * 60 * 1000,
        onUploadProgress: (event) => {
          if (event.total)
            setProgress(Math.round((event.loaded / event.total) * 100));
        },
      }),
    onSuccess: async () => {
      await refresh();
      toast.success("APK uploaded");
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => setProgress(null),
  });

  const changeStatus = useMutation({
    mutationFn: (release: Release) =>
      apiClient.patch(`${endpoint}/${release.id}`, { active: !release.active }),
    onSuccess: async () => {
      await refresh();
      toast.success("Release status updated");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const apk = body.get("apk");
    if (
      !(apk instanceof File) ||
      !apk.name.toLowerCase().endsWith(".apk") ||
      apk.size === 0 ||
      apk.size >= 200 * 1024 * 1024
    ) {
      toast.error("Choose an APK smaller than 200 MB.");
      return;
    }
    upload.mutate(body, { onSuccess: () => form.reset() });
  }

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Android Releases</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The landing page offers the active release for download.
        </p>
      </div>
      <form onSubmit={submit} className="rounded-lg border bg-card p-4">
        <fieldset
          disabled={upload.isPending}
          className="flex flex-wrap items-end gap-4"
        >
          <label className="grid gap-1">
            Version
            <Input
              name="version"
              required
              maxLength={50}
              placeholder="1.4.0+34"
            />
          </label>
          <label className="grid gap-1">
            APK file
            <Input
              type="file"
              name="apk"
              accept=".apk,application/vnd.android.package-archive"
              required
            />
          </label>
          <Button type="submit" aria-live="polite">
            {upload.isPending
              ? progress === null
                ? "Uploading…"
                : `Uploading ${progress}%`
              : "Upload APK"}
          </Button>
        </fieldset>
      </form>
      {isPending && <p role="status">Loading releases…</p>}
      {isError && (
        <div role="alert" className="flex items-center gap-3">
          <p>Could not load releases.</p>
          <Button variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}
      {data?.length === 0 && <p>No APKs uploaded yet.</p>}
      {!!data?.length && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full min-w-[35rem] text-left text-sm">
            <thead>
              <tr className="border-b">
                {["Version", "File size", "Uploaded", "Status", "Action"].map(
                  (heading) => (
                    <th key={heading} scope="col" className="p-3">
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((release) => (
                <tr key={release.id} className="border-b last:border-b-0">
                  <td className="p-3 font-medium">{release.version}</td>
                  <td className="p-3">
                    {(release.sizeBytes / 1024 ** 2).toFixed(1)} MB
                  </td>
                  <td className="p-3">
                    {new Date(release.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    {release.active ? "Active" : "Inactive"}
                  </td>
                  <td className="p-3">
                    <Button
                      variant={release.active ? "outline" : "default"}
                      size="sm"
                      disabled={changeStatus.isPending}
                      aria-label={`${release.active ? "Deactivate" : "Activate"} ${release.version}`}
                      onClick={() => changeStatus.mutate(release)}
                    >
                      {release.active ? "Deactivate" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
