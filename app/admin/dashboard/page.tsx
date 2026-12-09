import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/dashboard/AdminDashboardView";

export const metadata: Metadata = {
  title: "Resumen · Administración · Talented",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
