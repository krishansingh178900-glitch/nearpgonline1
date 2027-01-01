"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  FoodType,
  GenderType,
  Hostel,
  HostelFilters,
  RoomType,
  SortOption,
} from "@/lib/data";
import { HostelCard } from "@/components/HostelCard";

interface SearchClientProps {
  initialHostels: Hostel[];
  initialTotal: number;
  initialFilters: HostelFilters;
}

const ROOM_TYPES: RoomType[] = ["Single", "Double", "Triple"];
const GENDERS: GenderType[] = ["Boys", "Girls", "Co-ed"];
const FOOD_OPTIONS: FoodType[] = ["Veg", "Non-veg", "Meals included"];
const FACILITY_OPTIONS = ["Wi-Fi", "Air conditioning", "Laundry"];

export function SearchClient({
  initialHostels,
  initialTotal,
  initialFilters,
}: SearchClientProps) {
  const router = useRouter();

  const [cityInput, setCityInput] = useState(initialFilters.city ?? "");
  const [locationInput, setLocationInput] = useState(
    initialFilters.location ?? initialFilters.city ?? ""
  );
  const [maxBudget, setMaxBudget] = useState<number>(
    initialFilters.maxBudget ?? 12000
  );
  const [roomTypes, setRoomTypes] = useState<RoomType[]>(
    initialFilters.roomType ?? []
  );
  const [gender, setGender] = useState<GenderType | undefined>(
    initialFilters.gender
  );
  const [food, setFood] = useState<FoodType[]>(initialFilters.food ?? []);
  const [facilities, setFacilities] = useState<string[]>(
    initialFilters.facilities ?? []
  );
  const [sort, setSort] = useState<SortOption>(
    initialFilters.sort ?? "lowest_price"
  );

  function buildSearchUrl(overrides?: {
    city?: string;
    sort?: SortOption;
    reset?: boolean;
  }) {
    if (overrides?.reset) {
      return "/search";
    }
    const params = new URLSearchParams();
    const nextCity = overrides?.city !== undefined ? overrides.city : cityInput;
    const nextSort = overrides?.sort !== undefined ? overrides.sort : sort;

    if (nextCity.trim()) params.set("city", nextCity.trim());
    if (locationInput.trim() && locationInput.trim() !== nextCity.trim()) {
      params.set("location", locationInput.trim());
    }
    if (maxBudget !== 12000) params.set("maxBudget", String(maxBudget));
    if (roomTypes.length > 0) params.set("roomType", roomTypes.join(","));
    if (gender) params.set("gender", gender);
    if (food.length > 0) params.set("food", food.join(","));
    if (facilities.length > 0) params.set("facilities", facilities.join(","));
    if (nextSort && nextSort !== "lowest_price") params.set("sort", nextSort);

    const qs = params.toString();
    return qs ? `/search?${qs}` : "/search";
  }

  function handleTopSearch(e: React.FormEvent) {
    e.preventDefault();
    setLocationInput(cityInput);
    router.push(buildSearchUrl({ city: cityInput }));
  }

  function handleApplyFilters(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildSearchUrl());
  }

  function handleSortChange(nextSort: SortOption) {
    setSort(nextSort);
    router.push(buildSearchUrl({ sort: nextSort }));
  }

  function toggleItem<T>(list: T[], item: T, setter: (v: T[]) => void) {
    if (list.includes(item)) {
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  }

  const activeCity = initialFilters.city || initialFilters.location;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Search Bar */}
      <form
        onSubmit={handleTopSearch}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="Search city or area, e.g. Kota, Pune, Hinjewadi"
          aria-label="Search city or area"
          className="w-full flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#157a3d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116331]"
        >
          Search
        </button>
      </form>

      {/* Main Content */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-3">
          <form
            onSubmit={handleApplyFilters}
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <h2 className="text-base font-bold text-gray-900">Filters</h2>

            {/* Location */}
            <div className="mt-4">
              <label
                htmlFor="filter-location"
                className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500"
              >
                Location
              </label>
              <input
                id="filter-location"
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="City or area"
                className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-[#157a3d] focus:outline-none"
              />
            </div>

            {/* Budget Slider */}
            <div className="mt-5">
              <label
                htmlFor="filter-budget"
                className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500"
              >
                Budget per month
              </label>
              <input
                id="filter-budget"
                type="range"
                min={3000}
                max={25000}
                step={500}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="mt-2 w-full accent-[#157a3d]"
              />
              <p className="mt-1 text-xs font-medium text-gray-700">
                ₹3,000 to ₹{maxBudget.toLocaleString("en-IN")}
              </p>
            </div>

            {/* Room Type */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Room type
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ROOM_TYPES.map((type) => {
                  const active = roomTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleItem(roomTypes, type, setRoomTypes)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#157a3d] text-white"
                          : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gender */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Gender
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {GENDERS.map((g) => {
                  const active = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(active ? undefined : g)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#157a3d] text-white"
                          : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Food */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Food
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {FOOD_OPTIONS.map((f) => {
                  const active = food.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleItem(food, f, setFood)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#157a3d] text-white"
                          : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Facilities */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Facilities
              </p>
              <div className="mt-2 space-y-2">
                {FACILITY_OPTIONS.map((fac) => {
                  const checked = facilities.includes(fac);
                  return (
                    <label
                      key={fac}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          toggleItem(facilities, fac, setFacilities)
                        }
                        className="h-4 w-4 rounded border-gray-300 text-[#157a3d] accent-[#157a3d]"
                      />
                      <span>{fac}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-[#157a3d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116331]"
            >
              Apply filters
            </button>
          </form>
        </aside>

        {/* Results Area */}
        <section className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-[#0f5129]">
              {initialTotal} {initialTotal === 1 ? "hostel" : "hostels"}
              {activeCity ? ` near ${activeCity}` : ""}
            </h1>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-gray-500">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-[#157a3d] focus:outline-none"
              >
                <option value="lowest_price">Lowest price</option>
                <option value="highest_price">Highest price</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {initialHostels.length > 0 ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {initialHostels.map((hostel) => (
                <HostelCard key={hostel.id} hostel={hostel} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-gray-200 bg-[#f2fcf5] p-10 text-center">
              <p className="text-base font-semibold text-gray-900">
                No hostels found yet
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Try adjusting your filters or talk to a counsellor for free
                recommendations.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/search")}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset filters
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
