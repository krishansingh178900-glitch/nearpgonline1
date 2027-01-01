import { getPGs } from "@/lib/data";
import { PGsListClient } from "@/components/admin/PGsListClient";

export default async function AdminPGsPage() {
  const pgs = await getPGs();
  return <PGsListClient initialPGs={pgs} />;
}
