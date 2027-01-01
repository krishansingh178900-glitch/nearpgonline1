import Link from "next/link";
import { getHostelBySlug } from "@/lib/data";

interface HostelDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function HostelDetailPage({
  params,
}: HostelDetailPageProps) {
  const { slug } = await params;
  const hostel = await getHostelBySlug(slug);

  if (!hostel) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-[#f2fcf5] p-10">
          <h1 className="text-2xl font-bold text-gray-900">
            Hostel not found yet
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            This hostel listing is not available yet or the database is not
            connected.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/search"
              className="rounded-xl bg-[#157a3d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116331]"
            >
              Browse hostels
            </Link>
            <Link
              href="/counselling"
              className="rounded-xl bg-[#e8faee] px-5 py-2.5 text-sm font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0]"
            >
              Get counselling
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mainImage = hostel.images[0];
  const thumbnails = hostel.images.slice(1, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-gray-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/search" className="hover:text-[#157a3d]">
              {hostel.city}
            </Link>
          </li>
          <li>/</li>
          <li>{hostel.area}</li>
          <li>/</li>
          <li className="font-medium text-gray-800">{hostel.name}</li>
        </ol>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left Column */}
        <div className="lg:col-span-8">
          {/* Photo Gallery */}
          <div className="overflow-hidden rounded-2xl bg-[#e8faee]">
            {mainImage ? (
              <img
                src={mainImage}
                alt={hostel.name}
                className="h-72 w-full object-cover sm:h-96"
              />
            ) : (
              <div className="flex h-72 w-full items-center justify-center text-sm font-medium text-[#157a3d] sm:h-96">
                No photos available
              </div>
            )}
          </div>

          {thumbnails.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {thumbnails.map((img, idx) => (
                <div
                  key={idx}
                  className="h-24 overflow-hidden rounded-xl bg-[#e8faee] sm:h-28"
                >
                  <img
                    src={img}
                    alt={`${hostel.name} view ${idx + 2}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Title & Address */}
          <div className="mt-6">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {hostel.name}
            </h1>
            <p className="mt-1 text-sm text-gray-600">{hostel.address}</p>

            {/* Primary Actions */}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/apply?hostel=${encodeURIComponent(hostel.slug)}`}
                className="rounded-xl bg-[#157a3d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116331]"
              >
                Apply Now
              </Link>
              <Link
                href={`/visit?hostel=${encodeURIComponent(hostel.slug)}`}
                className="rounded-xl bg-[#e8faee] px-6 py-3 text-sm font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0]"
              >
                Request a Visit
              </Link>
            </div>
          </div>

          {/* Sharing Prices */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Single sharing", price: hostel.prices.single },
              { label: "Double sharing", price: hostel.prices.double },
              { label: "Triple sharing", price: hostel.prices.triple },
            ].map((tier) => (
              <div
                key={tier.label}
                className="rounded-2xl border border-gray-200 bg-white p-4"
              >
                <p className="text-xs font-semibold text-gray-700">
                  {tier.label}
                </p>
                {tier.price !== undefined ? (
                  <>
                    <p className="mt-2 text-2xl font-bold text-[#157a3d]">
                      ₹{tier.price.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      per person / month
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-gray-400">Not available</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Entry and meal timings */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-bold text-gray-900">
              Entry and meal timings
            </h2>
            <dl className="mt-4 divide-y divide-gray-100 text-sm">
              {[
                { label: "Gate entry", value: hostel.timings.gateEntry },
                { label: "Breakfast", value: hostel.timings.breakfast },
                { label: "Lunch", value: hostel.timings.lunch },
                { label: "Dinner", value: hostel.timings.dinner },
                { label: "Late return", value: hostel.timings.lateReturn },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <dt className="text-gray-500">{row.label}</dt>
                  <dd className="font-semibold text-[#0f5129]">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Facilities */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-bold text-gray-900">Facilities</h2>
            {hostel.facilities.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {hostel.facilities.map((facility) => (
                  <span
                    key={facility}
                    className="rounded-full bg-[#e8faee] px-3 py-1.5 text-center text-xs font-semibold text-[#0f5129]"
                  >
                    {facility}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
                No facilities listed yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
