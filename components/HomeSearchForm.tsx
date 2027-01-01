"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function HomeSearchForm() {
  const router = useRouter();
  const [city, setCity] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = city.trim();
    if (trimmed) {
      router.push(`/search?city=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Search city or area, e.g. Kota, Pune, Hinjewadi"
        aria-label="Search city or area"
        className="w-full flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
      />
      <button
        type="submit"
        className="rounded-xl bg-[#157a3d] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#116331] sm:w-auto"
      >
        Search
      </button>
    </form>
  );
}
