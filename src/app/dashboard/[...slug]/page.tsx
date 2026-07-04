"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const ApplicationDetailContent = dynamic(
  () => import("@/app/dashboard/applications/[id]/_content"),
  { ssr: false }
);
const BookingDetailsStandaloneContent = dynamic(
  () => import("@/app/dashboard/booking-details/[id]/_content"),
  { ssr: false }
);
const BookingDetailsContent = dynamic(
  () => import("@/app/dashboard/bookings/[id]/_content"),
  { ssr: false }
);
const CustomerDetailsContent = dynamic(
  () => import("@/app/dashboard/customers/[id]/_content"),
  { ssr: false }
);
const ReportDetailContent = dynamic(
  () => import("@/app/dashboard/report/[id]/_content"),
  { ssr: false }
);
const StylistDetailsContent = dynamic(
  () => import("@/app/dashboard/stylist/[id]/_content"),
  { ssr: false }
);

export default function DynamicDashboardPage() {
  const pathname = usePathname();
  const p = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  if (p.startsWith("/dashboard/applications/"))
    return <ApplicationDetailContent />;
  if (p.startsWith("/dashboard/booking-details/"))
    return <BookingDetailsStandaloneContent />;
  if (p.startsWith("/dashboard/bookings/")) {
    if (p === "/dashboard/bookings") return null;
    return <BookingDetailsContent />;
  }
  if (p.startsWith("/dashboard/customers/")) return <CustomerDetailsContent />;
  if (p.startsWith("/dashboard/report/")) return <ReportDetailContent />;
  if (p.startsWith("/dashboard/stylist/")) return <StylistDetailsContent />;

  return null;
}

export const runtime = "edge";
