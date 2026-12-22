import type { ComponentType, SVGProps } from "react";
import { ChartLine, Database, Globe } from "lucide-react";
import { DashboardIcon } from "@/components/icons/dashboard-icon";
import { AssetsNavIcon } from "@/components/icons/assets-nav-icon";
import { CustomersNavIcon } from "@/components/icons/customers-nav-icon";
import { WishesNavIcon } from "@/components/icons/wishes-nav-icon";

export interface NavChildItem {
  title: string;
  pageTitle?: string;
  url: string;
}

export interface NavMainItem {
  title: string;
  pageTitle?: string;
  url: string;
  icon?: NavIcon;
  /** When set, the item renders as a collapsible section (collapsed by
   *  default) and `url` is only used as the active-state prefix. */
  children?: NavChildItem[];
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
  {
    title: "Landing",
    url: "/dashboard/landing",
    icon: Globe,
    children: [
      {
        title: "Contact Inbox",
        url: "/dashboard/landing/contacts",
      },
      {
        title: "Android Releases",
        url: "/dashboard/landing/android",
      },
    ],
  },
  {
    title: "Base Data",
    url: "/dashboard/base-data",
    icon: Database,
    children: [
      {
        title: "Asset Categories",
        pageTitle: "Asset Categories",
        url: "/dashboard/base-data/asset-categories",
      },
    ],
  },
];

type NavSearchParams = Pick<URLSearchParams, "get"> | null | undefined;

export function matchNavItem(
  pathname: string,
  _searchParams?: NavSearchParams
): NavMainItem | NavChildItem | undefined {
  // Children first (most specific), then top-level items by longest url so
  // nested routes like /dashboard/assets don't resolve to /dashboard.
  const children = navMainAdmin.flatMap((item) => item.children ?? []);
  const childMatch = [...children]
    .sort((a, b) => b.url.length - a.url.length)
    .find(
      (item) => pathname === item.url || pathname.startsWith(item.url + "/")
    );
  if (childMatch) return childMatch;
  return [...navMainAdmin]
    .sort((a, b) => b.url.length - a.url.length)
    .find(
      (item) => pathname === item.url || pathname.startsWith(item.url + "/")
    );
}
