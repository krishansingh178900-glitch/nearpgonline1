"use client";

import Link from "next/link";
import { useState } from "react";
import { saveRooms } from "@/lib/data";
import type { RoomTierInput } from "@/lib/data";

function createEmptyTier(label = "Single sharing"): RoomTierInput {
  return {
    id: crypto.randomUUID(),
    sharingType: label,
    totalRooms: 0,
    totalBeds: 0,
    availableBeds: 0,
    monthlyPrice: 0,
    deposit: 0,
  };
}

export default function AdminRoomSetupPage() {
  const [tiers, setTiers] = useState<RoomTierInput[]>([
    createEmptyTier("Single sharing"),
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const totalRooms = tiers.reduce((acc, t) => acc + (t.totalRooms || 0), 0);
  const totalBeds = tiers.reduce((acc, t) => acc + (t.totalBeds || 0), 0);
  const availableBeds = tiers.reduce(
    (acc, t) => acc + (t.availableBeds || 0),
    0
  );

  function updateTier(id: string, patch: Partial<RoomTierInput>) {
    setTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }

  function addTier() {
    const nextLabel =
      tiers.length === 0
        ? "Single sharing"
        : tiers.length === 1
        ? "Double sharing"
        : tiers.length === 2
        ? "Triple sharing"
        : `${tiers.length + 1}-bed sharing`;
    setTiers((prev) => [...prev, createEmptyTier(nextLabel)]);
  }

  function removeTier(id: string) {
    setTiers((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleSaveRooms() {
    setError(null);
    setSuccess(null);

    for (const tier of tiers) {
      if (!tier.sharingType.trim()) {
        setError("Every sharing type must have a name.");
        return;
      }
      if (tier.availableBeds > tier.totalBeds) {
        setError(
          `In "${tier.sharingType}", available beds (${tier.availableBeds}) cannot exceed total beds (${tier.totalBeds}).`
        );
        return;
      }
      if (
        Number.isNaN(tier.monthlyPrice) ||
        tier.monthlyPrice < 0 ||
        Number.isNaN(tier.deposit) ||
        tier.deposit < 0
      ) {
        setError("Prices and deposits must be valid non-negative numbers.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await saveRooms("draft-pg", tiers);
      if (res.ok) {
        setSuccess("Rooms saved successfully.");
      } else {
        setError(res.error ?? "Database not connected yet.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Room setup</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Step 2 of 3 · prices are per person
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/add-pg"
            className="rounded-xl bg-[#e8faee] px-4 py-2 text-xs font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0]"
          >
            Back
          </Link>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSaveRooms}
            className="rounded-xl bg-[#157a3d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#116331] disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save rooms"}
          </button>
        </div>
      </div>

      {/* Live Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total rooms", value: totalRooms },
          { label: "Total beds", value: totalBeds },
          { label: "Available beds", value: availableBeds },
          { label: "Sharing types", value: tiers.length },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-gray-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-[#e8faee] px-4 py-3 text-xs font-medium text-[#0f5129]"
        >
          {success}
        </div>
      )}

      {/* Sharing Type Cards */}
      <div className="space-y-4">
        {tiers.map((tier) => {
          const occupied = Math.max(0, tier.totalBeds - tier.availableBeds);
          const pct =
            tier.totalBeds > 0
              ? Math.min(100, Math.round((occupied / tier.totalBeds) * 100))
              : 0;

          return (
            <div
              key={tier.id}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <input
                  type="text"
                  value={tier.sharingType}
                  onChange={(e) =>
                    updateTier(tier.id, { sharingType: e.target.value })
                  }
                  aria-label="Sharing type name"
                  className="text-base font-bold text-gray-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeTier(tier.id)}
                  className="text-xs font-medium text-gray-500 hover:text-red-600"
                >
                  Remove
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-5">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">
                    Total rooms
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.totalRooms}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        totalRooms: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">
                    Total beds
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.totalBeds}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        totalBeds: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">
                    Available beds
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.availableBeds}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        availableBeds: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">
                    Monthly price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.monthlyPrice}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        monthlyPrice: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">
                    Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.deposit}
                    onChange={(e) =>
                      updateTier(tier.id, {
                        deposit: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Occupancy Bar */}
              <div className="mt-4">
                <p className="text-xs text-gray-600">
                  Beds occupied: {occupied} of {tier.totalBeds} ({pct}%)
                </p>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#157a3d] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addTier}
        className="rounded-xl bg-[#e8faee] px-4 py-2.5 text-xs font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0]"
      >
        + Add sharing type
      </button>
    </div>
  );
}
