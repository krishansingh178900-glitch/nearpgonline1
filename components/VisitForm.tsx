"use client";

import { useState } from "react";
import { submitVisitRequest } from "@/lib/data";
import { getTomorrowDateString, isValidIndianMobile } from "@/lib/validation";

interface VisitFormProps {
  hostelSlug?: string;
}

const TIME_SLOTS = [
  "Morning, 9 to 12",
  "Afternoon, 12 to 4",
  "Evening, 4 to 7",
] as const;

type TimeSlot = (typeof TIME_SLOTS)[number];

export function VisitForm({ hostelSlug }: VisitFormProps) {
  const minDate = getTomorrowDateString();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState<TimeSlot>(
    "Afternoon, 12 to 4"
  );
  const [referralCode, setReferralCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!preferredDate || preferredDate < minDate) {
      setError("Please select a future date for your visit.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitVisitRequest({
        hostelSlug,
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        preferredDate,
        preferredTime,
        referralCode: referralCode.trim() || undefined,
      });

      if (result.ok) {
        setSuccess(result.message ?? "Visit request submitted successfully.");
      } else {
        setError(result.error ?? "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8"
      noValidate
    >
      <h1 className="text-2xl font-bold text-[#0f5129]">Request a visit</h1>
      <p className="mt-1 text-sm text-gray-600">
        Pick a day and time that suits you. Our team will call to confirm.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="visit-name"
            className="block text-xs font-semibold text-gray-800"
          >
            Full name *
          </label>
          <input
            id="visit-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="As written on your ID"
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
          />
        </div>

        <div>
          <label
            htmlFor="visit-mobile"
            className="block text-xs font-semibold text-gray-800"
          >
            Mobile number *
          </label>
          <input
            id="visit-mobile"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit mobile number"
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
          />
        </div>

        <div>
          <label
            htmlFor="visit-date"
            className="block text-xs font-semibold text-gray-800"
          >
            Preferred date *
          </label>
          <input
            id="visit-date"
            type="date"
            min={minDate}
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
          />
        </div>

        <div>
          <p className="block text-xs font-semibold text-gray-800">
            Preferred time *
          </p>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
            {TIME_SLOTS.map((slot) => {
              const active = preferredTime === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setPreferredTime(slot)}
                  className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#157a3d] text-white"
                      : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-referral"
            className="block text-xs font-semibold text-gray-800"
          >
            Referral code (optional)
          </label>
          <input
            id="visit-referral"
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            placeholder="e.g. RAHUL25"
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
          />
        </div>

        <div className="rounded-xl bg-[#e8faee] px-4 py-3 text-xs font-medium text-[#0f5129]">
          Our team will call you to confirm the visit. Your slot is only booked
          after we speak with you.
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

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#157a3d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116331] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Request visit"}
        </button>
      </div>
    </form>
  );
}
