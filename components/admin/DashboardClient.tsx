"use client";

import Link from "next/link";
import { useState } from "react";
import { updateStudentStatus } from "@/lib/data";
import type { AdminStats, StudentRequest } from "@/lib/data";

interface DashboardClientProps {
  stats: AdminStats;
  initialStudents: StudentRequest[];
}

export function DashboardClient({
  stats,
  initialStudents,
}: DashboardClientProps) {
  const [students, setStudents] = useState<StudentRequest[]>(initialStudents);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleStatusChange(
    id: string,
    status: "Confirmed" | "Cancelled"
  ) {
    if (status === "Cancelled") {
      const ok = window.confirm(
        "Are you sure you want to cancel this student request?"
      );
      if (!ok) return;
    }

    setActionError(null);
    setBusyId(id);
    try {
      const res = await updateStudentStatus(id, status);
      if (!res.ok) {
        setActionError(res.error ?? "Failed to update status.");
      } else {
        setStudents((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status } : s))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Live overview of PGs and student requests
          </p>
        </div>

        <Link
          href="/admin/add-pg"
          className="rounded-xl bg-[#157a3d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116331]"
        >
          + Add PG
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">Total PGs</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {stats.totalPGs}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#157a3d]">
            +{stats.addedThisMonth} added this month
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">Student Requests</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {stats.studentRequests}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#157a3d]">
            +{stats.requestsThisWeek} this week
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">
            Completed Admissions
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {stats.completedAdmissions}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#157a3d]">
            {stats.completionRate}% of all requests
          </p>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {actionError}
        </div>
      )}

      {/* Latest Student Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-bold text-gray-900">
            Latest student requests
          </h2>
        </div>

        {students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Hostel</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Referral</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">counselling</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/60">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {student.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{student.phone}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {student.hostelName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{student.type}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {student.referralCode ?? "None"}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{student.date}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                        {student.counselling ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() =>
                            handleStatusChange(student.id, "Confirmed")
                          }
                          className="rounded-full bg-[#157a3d] px-3 py-1 text-xs font-semibold text-white hover:bg-[#116331] disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() =>
                            handleStatusChange(student.id, "Cancelled")
                          }
                          className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                          Cancel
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
              No student requests yet
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Student applications, visit requests, and counselling leads will
              appear here once connected to the database.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
