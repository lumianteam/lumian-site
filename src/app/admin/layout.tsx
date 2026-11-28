import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import "@/components/admin/admin.css";

export const metadata: Metadata = {
  title: "پنل مدیریت — sudo studio",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" lang="fa" className="adm">
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
