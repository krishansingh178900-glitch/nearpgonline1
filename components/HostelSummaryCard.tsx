import type { Hostel } from "@/lib/data";

interface HostelSummaryCardProps {
  hostel: Hostel | null;
}

export function HostelSummaryCard({ hostel }: HostelSummaryCardProps) {
  if (!hostel) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex h-44 w-full items-center justify-center rounded-xl bg-[#e8faee] text-sm font-medium text-[#157a3d]">
          No hostel photo available
        </div>
        <div className="mt-4">
          <p className="text-base font-bold text-gray-900">
            No hostel selected
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Hostel details will appear here once connected to the database.
          </p>
        </div>
      </div>
    );
  }

  const coverImage = hostel.images[0];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="h-48 w-full overflow-hidden rounded-xl bg-[#e8faee]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={hostel.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#157a3d]">
            No photo available
          </div>
        )}
      </div>

      <div className="mt-4">
        <h2 className="text-lg font-bold text-gray-900">{hostel.name}</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          {hostel.area}, {hostel.city}
        </p>

        <div className="my-4 border-t border-gray-100" />

        <p className="text-xs font-medium text-gray-500">Starts at</p>
        <p className="mt-0.5 text-2xl font-bold text-[#157a3d]">
          ₹{hostel.startingPrice.toLocaleString("en-IN")} / month
        </p>

        {hostel.highlights.length > 0 && (
          <p className="mt-2 text-xs text-gray-600">
            {hostel.highlights.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}
