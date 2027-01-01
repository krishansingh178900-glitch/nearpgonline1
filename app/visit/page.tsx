import { getHostelBySlug } from "@/lib/data";
import { HostelSummaryCard } from "@/components/HostelSummaryCard";
import { VisitForm } from "@/components/VisitForm";

interface VisitPageProps {
  searchParams: Promise<{ hostel?: string }>;
}

export default async function VisitPage({ searchParams }: VisitPageProps) {
  const { hostel: hostelSlug } = await searchParams;
  const hostel = hostelSlug ? await getHostelBySlug(hostelSlug) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <HostelSummaryCard hostel={hostel} />

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-bold text-[#0f5129]">
              What happens next
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-gray-700">
              <li>1. We call to confirm your visit day and time</li>
              <li>2. You visit the hostel with a counsellor</li>
              <li>3. Apply only if the hostel feels right</li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-8">
          <VisitForm hostelSlug={hostelSlug} />
        </div>
      </div>
    </div>
  );
}
