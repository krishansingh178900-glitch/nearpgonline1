import { getHostelBySlug } from "@/lib/data";
import { HostelSummaryCard } from "@/components/HostelSummaryCard";
import { ApplyForm } from "@/components/ApplyForm";

interface ApplyPageProps {
  searchParams: Promise<{ hostel?: string }>;
}

export default async function ApplyPage({ searchParams }: ApplyPageProps) {
  const { hostel: hostelSlug } = await searchParams;
  const hostel = hostelSlug ? await getHostelBySlug(hostelSlug) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <HostelSummaryCard hostel={hostel} />
        </div>
        <div className="lg:col-span-8">
          <ApplyForm hostelSlug={hostelSlug} />
        </div>
      </div>
    </div>
  );
}
