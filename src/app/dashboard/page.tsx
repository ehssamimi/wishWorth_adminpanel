"use client";

import { usePageTitle } from "@/hooks/use-page-title";

export default function Page() {
  const { title } = usePageTitle();

  return (
    <div className="flex flex-col gap-[10px]">
      <h1 className="admin-page-title">{title}</h1>
      <p className="text-sm text-muted-foreground">
        Welcome to your admin dashboard.
      </p>
    </div>
  );
}
