import { getStudents } from "@/lib/data";
import { StudentsClient } from "@/components/admin/StudentsClient";

export default async function AdminStudentsPage() {
  const { students, total } = await getStudents({ page: 1, pageSize: 10 });
  return <StudentsClient initialStudents={students} initialTotal={total} />;
}
