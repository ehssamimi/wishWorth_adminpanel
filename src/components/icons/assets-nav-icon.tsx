import * as React from "react";

import { cn } from "@/lib/utils";

/** Coins / assets icon for the sidebar. */
export function AssetsNavIcon({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden
      {...props}
    >
      <ellipse
        cx="7"
        cy="5"
        rx="5.25"
        ry="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M1.75 5V10C1.75 11.38 4.1 12.5 7 12.5C8.02 12.5 8.98 12.36 9.79 12.12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M1.75 10V14C1.75 15.38 4.1 16.5 7 16.5C7.7 16.5 8.37 16.43 8.98 16.31"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse
        cx="13.5"
        cy="12"
        rx="4.75"
        ry="2.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8.75 12V16.5C8.75 17.74 10.88 18.75 13.5 18.75C16.12 18.75 18.25 17.74 18.25 16.5V12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
