import { getAdminStats, getStudents } from "@/lib/data";
import { DashboardClient } from "@/components/admin/DashboardClient";

export default async function AdminDashboardPage() {
  const [stats, studentResult] = await Promise.all([
    getAdminStats(),
    getStudents({ page: 1, pageSize: 10 }),
  ]);

  return (
    <DashboardClient stats={stats} initialStudents={studentResult.students} />
  );
}
