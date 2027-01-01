import Link from "next/link";
import { Building2 } from "lucide-react";
import { getHostels } from "@/lib/data";
import { HostelCard } from "@/components/HostelCard";
import { HomeSearchForm } from "@/components/HomeSearchForm";

export default async function HomePage() {
  const { hostels } = await getHostels({ sort: "lowest_price" });

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#e8faee]">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#0f5129] sm:text-4xl lg:text-5xl">
              Find The Right Hostel. Get The Right Guidance.
            </h1>
            <p className="mt-4 max-w-xl text-base text-gray-700 sm:text-lg">
              Compare verified PGs in your city, then talk to a counsellor for
              free before you choose.
            </p>

            <HomeSearchForm />

            <div className="mt-5">
              <Link
                href="/search"
                className="inline-flex items-center justify-center rounded-xl bg-[#157a3d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116331]"
              >
                Explore Hostels
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-2xl border border-[#157a3d]/15 bg-white/80 p-6 text-center shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8faee] text-[#157a3d]">
                <Building2 className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900">
                Verified Student PGs &amp; Hostels
              </p>
              <p className="mt-1 max-w-xs text-xs text-gray-500">
                Browse hostels by city, budget, and sharing type with free
                counsellor support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Hostels Row */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {hostels.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hostels.slice(0, 3).map((hostel) => (
              <HostelCard key={hostel.id} hostel={hostel} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#157a3d]/15 bg-white p-8 text-center shadow-sm">
            <p className="text-base font-semibold text-gray-900">
              No hostels found yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Hostels will appear here once listings are added. Need help
              finding a PG?
            </p>
            <div className="mt-4">
              <Link
                href="/counselling"
                className="inline-flex items-center rounded-lg bg-[#157a3d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#116331]"
              >
                Get free counselling
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
