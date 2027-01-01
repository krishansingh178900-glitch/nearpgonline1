"use client";

import Link from "next/link";
import { useState } from "react";
import { deletePG, updatePG } from "@/lib/data";
import type { AdminPG } from "@/lib/data";

interface PGsListClientProps {
  initialPGs: AdminPG[];
}

export function PGsListClient({ initialPGs }: PGsListClientProps) {
  const [pgs, setPgs] = useState<AdminPG[]>(initialPGs);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleToggleLive(pg: AdminPG) {
    setError(null);
    setBusyId(pg.id);
    try {
      const res = await updatePG(pg.id, { isLive: !pg.isLive });
      if (!res.ok) {
        setError(res.error ?? "Failed to update live status.");
      } else {
        setPgs((prev) =>
          prev.map((item) =>
            item.id === pg.id ? { ...item, isLive: !pg.isLive } : item
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(pg: AdminPG) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${pg.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setError(null);
    setBusyId(pg.id);
    try {
      const res = await deletePG(pg.id);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete PG.");
      } else {
        setPgs((prev) => prev.filter((item) => item.id !== pg.id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">PGs</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Manage all hostels, edit details, or toggle live visibility
          </p>
        </div>

        <Link
          href="/admin/add-pg"
          className="rounded-xl bg-[#157a3d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116331]"
        >
          + Add PG
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {pgs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Hostel</th>
                  <th className="px-4 py-3">City / Area</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Live on site</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pgs.map((pg) => (
                  <tr key={pg.id} className="hover:bg-gray-50/60">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {pg.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {pg.area}, {pg.city}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{pg.type}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={pg.isLive}
                        disabled={busyId === pg.id}
                        onClick={() => handleToggleLive(pg)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                          pg.isLive ? "bg-[#157a3d]" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            pg.isLive ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/admin/add-pg?id=${encodeURIComponent(pg.id)}`}
                          className="text-xs font-semibold text-[#157a3d] hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === pg.id}
                          onClick={() => handleDelete(pg)}
                          className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-gray-900">
              No PGs added yet
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Click &ldquo;+ Add PG&rdquo; to create your first hostel listing.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
