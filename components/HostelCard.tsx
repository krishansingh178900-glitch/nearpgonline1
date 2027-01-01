import Link from "next/link";
import type { Hostel } from "@/lib/data";

interface HostelCardProps {
  hostel: Hostel;
  compact?: boolean;
}

export function HostelCard({ hostel, compact = false }: HostelCardProps) {
  const coverImage = hostel.images[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-44 w-full bg-[#e8faee]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={hostel.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#157a3d]">
            No photo available
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="text-base font-bold text-gray-900">{hostel.name}</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {hostel.area}, {hostel.city}
            {hostel.landmark ? ` · ${hostel.landmark}` : ""}
          </p>
          {!compact && hostel.highlights.length > 0 && (
            <p className="mt-2 text-xs text-gray-600">
              {hostel.highlights.join(" · ")}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-[#157a3d]">
            from ₹{hostel.startingPrice.toLocaleString("en-IN")} / month
          </p>
          {!compact && (
            <Link
              href={`/hostel/${hostel.slug}`}
              className="rounded-lg bg-[#157a3d] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#116331]"
            >
              View details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
