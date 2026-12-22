"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/api-client";

type Contact = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export default function LandingContactsPage() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useQuery({
      queryKey: ["landing-contacts", page],
      queryFn: async () => {
        const response = await apiClient.get<{
          items: Contact[];
          hasNext: boolean;
        }>("/admin/landing/contacts", { params: { page } });
        return response.data;
      },
      placeholderData: keepPreviousData,
    });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Contact Inbox</h1>
        <Button
          variant="outline"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          Refresh
        </Button>
      </div>
      {isPending && <p role="status">Loading messages…</p>}
      {isError && <p role="alert">Could not load messages. Try refreshing.</p>}
      {data?.items.length === 0 && <p>No contact messages yet.</p>}
      <ul className="grid gap-3">
        {data?.items.map((contact) => (
          <li
            key={contact.id}
            className="min-w-0 rounded-lg border bg-card p-4"
          >
            <details>
              <summary className="cursor-pointer space-y-1 wrap-anywhere">
                <strong className="mr-3">{contact.name}</strong>
                <span>{contact.email}</span>
                <time
                  dateTime={contact.createdAt}
                  className="block text-sm text-muted-foreground"
                >
                  {new Date(contact.createdAt).toLocaleString()}
                </time>
              </summary>
              <p className="mt-4 whitespace-pre-wrap wrap-anywhere">
                {contact.message}
              </p>
            </details>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          disabled={page === 1 || isFetching}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </Button>
        <span>Page {page}</span>
        <Button
          variant="outline"
          disabled={isPlaceholderData || !data?.hasNext || isFetching}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}
