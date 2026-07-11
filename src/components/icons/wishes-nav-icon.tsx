import * as React from "react";

import { cn } from "@/lib/utils";

/** Gift icon for the Wishes sidebar item. */
export function WishesNavIcon({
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
      <path
        d="M2.5 9.5h15V17a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V9.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M1.75 6.5h16.5v3H1.75v-3ZM10 6.5V18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 6.5S8.5 2.5 6.25 2.5A1.75 1.75 0 0 0 6.25 6H10Zm0 0s1.5-4 3.75-4a1.75 1.75 0 0 1 0 3.5H10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
