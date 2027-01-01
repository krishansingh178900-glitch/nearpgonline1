"use client";

import { useState } from "react";
import { getStudents, updateStudentStatus } from "@/lib/data";
import type {
  StudentRequest,
  StudentRequestStatus,
  StudentRequestType,
} from "@/lib/data";

interface StudentsClientProps {
  initialStudents: StudentRequest[];
  initialTotal: number;
}

export function StudentsClient({
  initialStudents,
  initialTotal,
}: StudentsClientProps) {
  const [students, setStudents] = useState<StudentRequest[]>(initialStudents);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [query, setQuery] = useState("");
  const [hostelFilter, setHostelFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState<StudentRequestType | "All">(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<
    StudentRequestStatus | "All"
  >("All");

  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchStudents(nextPage = 1) {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudents({
        query: query.trim() || undefined,
        hostel: hostelFilter === "All" ? undefined : hostelFilter,
        type: typeFilter,
        status: statusFilter,
        page: nextPage,
        pageSize: 10,
      });
      setStudents(res.students);
      setTotal(res.total);
      setPage(res.page);
      setTotalPages(res.totalPages);
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setQuery("");
    setHostelFilter("All");
    setTypeFilter("All");
    setStatusFilter("All");
    fetchStudents(1);
  }

  async function handleStatus(id: string, status: StudentRequestStatus) {
    if (status === "Cancelled") {
      const ok = window.confirm(
        "Are you sure you want to cancel this student request?"
      );
      if (!ok) return;
    }

    setError(null);
    setBusyId(id);
    try {
      const res = await updateStudentStatus(id, status);
      if (!res.ok) {
        setError(res.error ?? "Database not connected yet.");
      } else {
        setStudents((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status } : s))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  function handleExportCsv() {
    const headers = [
      "Name",
      "Phone",
      "Hostel",
      "Type",
      "Referral",
      "Date",
      "Counselling",
      "Status",
    ];
    const rows = students.map((s) => [
      s.name,
      s.phone,
      s.hostelName ?? "",
      s.type,
      s.referralCode ?? "",
      s.date,
      s.counselling ? "Yes" : "No",
      s.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nearpg-students.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="mt-0.5 text-xs text-gray-500">{total} requests</p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="rounded-xl bg-[#e8faee] px-4 py-2 text-xs font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0]"
        >
          Export list
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchStudents(1);
          }}
          placeholder="Search name, phone or referral"
          className="min-w-[220px] flex-1 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-900 focus:border-[#157a3d] focus:outline-none"
        />

        <select
          value={hostelFilter}
          onChange={(e) => setHostelFilter(e.target.value)}
          aria-label="Filter by hostel"
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 focus:border-[#157a3d] focus:outline-none"
        >
          <option value="All">Hostel: All</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(e.target.value as StudentRequestType | "All")
          }
          aria-label="Filter by type"
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 focus:border-[#157a3d] focus:outline-none"
        >
          <option value="All">Type: All</option>
          <option value="Visit">Visit</option>
          <option value="Apply">Apply</option>
          <option value="Counselling">Counselling</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as StudentRequestStatus | "All")
          }
          aria-label="Filter by status"
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 focus:border-[#157a3d] focus:outline-none"
        >
          <option value="All">Status: All</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          type="button"
          onClick={() => fetchStudents(1)}
          disabled={loading}
          className="rounded-xl bg-[#157a3d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#116331] disabled:opacity-50"
        >
          Apply
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="text-xs font-semibold text-[#157a3d] hover:underline"
        >
          Clear
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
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
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => handleStatus(student.id, "Confirmed")}
                          className="rounded-full bg-[#157a3d] px-3 py-1 text-xs font-semibold text-white hover:bg-[#116331] disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => handleStatus(student.id, "Completed")}
                          className="rounded-full bg-[#e8faee] px-3 py-1 text-xs font-semibold text-[#157a3d] hover:bg-[#d5f5e0] disabled:opacity-50"
                        >
                          Mark completed
                        </button>
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => handleStatus(student.id, "Cancelled")}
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
              Student requests will appear here once connected to the database.
            </p>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-4 py-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => fetchStudents(page - 1)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Prev
          </button>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => fetchStudents(page + 1)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
