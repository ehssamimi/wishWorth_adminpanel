import type { ComponentType, SVGProps } from "react";
import { ChartLine } from "lucide-react";
import { DashboardIcon } from "@/components/icons/dashboard-icon";
import { AssetsNavIcon } from "@/components/icons/assets-nav-icon";
import { CustomersNavIcon } from "@/components/icons/customers-nav-icon";
import { WishesNavIcon } from "@/components/icons/wishes-nav-icon";

export interface NavMainItem {
  title: string;
  pageTitle?: string;
  url: string;
  icon?: NavIcon;
}

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export const navMainAdmin: NavMainItem[] = [
  {
    title: "Dashboard",
    pageTitle: "Dashboard",
    url: "/dashboard",
    icon: DashboardIcon,
  },
  {
    title: "Users",
    pageTitle: "Users",
    url: "/dashboard/users",
    icon: CustomersNavIcon,
  },
  {
    title: "Assets",
    pageTitle: "Assets",
    url: "/dashboard/assets",
    icon: AssetsNavIcon,
  },
  {
    title: "Price History",
    pageTitle: "Price History",
    url: "/dashboard/price-history",
    icon: ChartLine,
  },
  {
    title: "Wishes",
    pageTitle: "Wishes",
    url: "/dashboard/wishes",
    icon: WishesNavIcon,
  },
];

type NavSearchParams = Pick<URLSearchParams, "get"> | null | undefined;

export function matchNavItem(
  pathname: string,
  _searchParams?: NavSearchParams
): NavMainItem | undefined {
  // Prefer the most specific (longest) matching url so nested routes like
  // /dashboard/assets don't resolve to the /dashboard item.
  return [...navMainAdmin]
    .sort((a, b) => b.url.length - a.url.length)
    .find(
      (item) => pathname === item.url || pathname.startsWith(item.url + "/")
    );
}
