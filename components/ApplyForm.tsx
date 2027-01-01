"use client";

import { useState } from "react";
import { submitApplication } from "@/lib/data";
import { isValidIndianMobile } from "@/lib/validation";

interface ApplyFormProps {
  hostelSlug?: string;
}

export function ApplyForm({ hostelSlug }: ApplyFormProps) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [consent, setConsent] = useState(false);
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
    if (!consent) {
      setError("Please tick the consent checkbox to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitApplication({
        hostelSlug,
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        referralCode: referralCode.trim() || undefined,
        consent,
      });

      if (result.ok) {
        setSuccess(result.message ?? "Application submitted successfully.");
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
      <h1 className="text-2xl font-bold text-[#0f5129]">
        Apply for this hostel
      </h1>
      <p className="mt-1 text-sm text-gray-600">
        Just your name and mobile number. Everything else is optional.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="apply-name"
            className="block text-xs font-semibold text-gray-800"
          >
            Full name *
          </label>
          <input
            id="apply-name"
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
            htmlFor="apply-mobile"
            className="block text-xs font-semibold text-gray-800"
          >
            Mobile number *
          </label>
          <input
            id="apply-mobile"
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
            htmlFor="apply-referral"
            className="block text-xs font-semibold text-gray-800"
          >
            Referral code (optional)
          </label>
          <input
            id="apply-referral"
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            placeholder="e.g. RAHUL25"
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#157a3d] focus:outline-none focus:ring-2 focus:ring-[#157a3d]/20"
          />
          <p className="mt-1 text-xs text-gray-500">
            Got a code from a friend or counsellor? Add it here.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-gray-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#157a3d] accent-[#157a3d]"
          />
          <span>
            I agree that Near PG Online and this hostel may call or message me
            on this number about my application.
          </span>
        </label>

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
          {submitting ? "Submitting..." : "Submit application"}
        </button>

        <p className="text-xs text-gray-500">
          We only use your number to contact you about this application.
        </p>
      </div>
    </form>
  );
}
