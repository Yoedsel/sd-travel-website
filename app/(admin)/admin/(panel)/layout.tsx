import { AdminShell } from "@/components/admin/AdminShell";

/** Authenticated CMS area. Access is enforced by proxy.ts (pages) and requireAdmin() (APIs). */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
