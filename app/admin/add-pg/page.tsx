"use client";

import Link from "next/link";
import { useState } from "react";
import { X, Upload } from "lucide-react";
import { createPG, uploadPhoto } from "@/lib/data";
import type { GenderType } from "@/lib/data";
import { isValidIndianMobile } from "@/lib/validation";

const HOSTEL_TYPES: GenderType[] = ["Boys", "Girls", "Co-ed"];
const FACILITY_CHIPS = [
  "Wi-Fi",
  "Laundry",
  "CCTV",
  "Meals",
  "Power backup",
  "Study hall",
  "AC",
  "Gym",
  "Housekeeping",
];

interface PhotoPreview {
  name: string;
  url: string;
}

export default function AdminAddPGPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState<GenderType>("Boys");
  const [ownerName, setOwnerName] = useState("");
  const [ownerMobile, setOwnerMobile] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [gateOpens, setGateOpens] = useState("");
  const [gateCloses, setGateCloses] = useState("");
  const [breakfast, setBreakfast] = useState("");
  const [lunch, setLunch] = useState("");
  const [dinner, setDinner] = useState("");
  const [snacks, setSnacks] = useState("");
  const [facilities, setFacilities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [isLive, setIsLive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function toggleFacility(item: string) {
    setFacilities((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);

    for (const file of Array.from(files)) {
      const validType =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!validType) {
        setError(`"${file.name}" is not a JPG or PNG image.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 5 MB size limit.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      setPhotos((prev) => [...prev, { name: file.name, url: previewUrl }]);

      const uploadRes = await uploadPhoto(file);
      if (!uploadRes.ok) {
        setError(
          uploadRes.error ??
            `Photo "${file.name}" previewed locally, but upload failed.`
        );
      }
    }
    e.target.value = "";
  }

  function removePhoto(idx: number) {
    setPhotos((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== idx);
    });
  }

  async function handleSave(status: "draft" | "published") {
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("Hostel name is required.");
      return;
    }
    if (!ownerName.trim()) {
      setError("Owner name is required.");
      return;
    }
    if (!isValidIndianMobile(ownerMobile)) {
      setError("Please enter a valid 10-digit Indian owner mobile number.");
      return;
    }
    if (!address.trim() || !city.trim()) {
      setError("Address and City are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createPG({
        name: name.trim(),
        type,
        ownerName: ownerName.trim(),
        ownerMobile: ownerMobile.trim(),
        description: description.trim(),
        address: address.trim(),
        city: city.trim(),
        area: area.trim(),
        lat: lat ? Number(lat) : undefined,
        lng: lng ? Number(lng) : undefined,
        gateOpens: gateOpens.trim(),
        gateCloses: gateCloses.trim(),
        breakfast: breakfast.trim(),
        lunch: lunch.trim(),
        dinner: dinner.trim(),
        snacks: snacks.trim(),
        facilities,
        photos: photos.map((p) => p.url),
        isLive,
        status,
      });

      if (res.ok) {
        setSuccess(
          status === "draft" ? "Draft saved." : "PG published successfully."
        );
      } else {
        setError(res.error ?? "Database not connected yet.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add a PG</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Step 1 of 3 · Fields marked * are required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={isLive}
              onClick={() => setIsLive((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                isLive ? "bg-[#157a3d]" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  isLive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-xs font-semibold text-gray-800">
              Live on site
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave("draft")}
            className="rounded-xl bg-[#e8faee] px-4 py-2 text-xs font-semibold text-[#157a3d] transition hover:bg-[#d5f5e0] disabled:opacity-50"
          >
            Save draft
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave("published")}
            className="rounded-xl bg-[#157a3d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#116331] disabled:opacity-50"
          >
            Publish
          </button>

          <Link
            href="/admin/add-pg/rooms"
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Step 2: Room setup →
          </Link>
        </div>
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

      {/* Two-Column Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-6">
          {/* Hostel details */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">Hostel details</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="pg-name"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Hostel name *
                </label>
                <input
                  id="pg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter hostel name"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                />
              </div>

              <div>
                <p className="block text-xs font-semibold text-gray-700">
                  Hostel type *
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HOSTEL_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        type === t
                          ? "bg-[#157a3d] text-white"
                          : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Owner contact */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">Owner contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="owner-name"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Owner name *
                </label>
                <input
                  id="owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Owner full name"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="owner-mobile"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Owner mobile *
                </label>
                <input
                  id="owner-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={ownerMobile}
                  onChange={(e) =>
                    setOwnerMobile(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="10-digit mobile"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="pg-desc"
                className="block text-xs font-semibold text-gray-700"
              >
                Description (shown on listing)
              </label>
              <textarea
                id="pg-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the hostel, nearby landmarks, and environment"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
              />
            </div>
          </section>

          {/* Photos */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">Photos</h2>
            <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-6 text-center hover:bg-gray-50">
              <Upload className="h-5 w-5 text-[#157a3d]" />
              <span className="mt-2 text-xs font-semibold text-gray-800">
                Drop photos here or browse
              </span>
              <span className="mt-1 text-[11px] text-gray-500">
                JPG or PNG, up to 5 MB each
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.url}
                    className="group relative h-24 overflow-hidden rounded-xl border border-gray-200"
                  >
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${photo.name}`}
                      onClick={() => removePhoto(idx)}
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-6">
          {/* Location */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">Location</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="pg-address"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Address *
                </label>
                <input
                  id="pg-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pg-city"
                    className="block text-xs font-semibold text-gray-700"
                  >
                    City *
                  </label>
                  <input
                    id="pg-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Kota"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pg-area"
                    className="block text-xs font-semibold text-gray-700"
                  >
                    Area
                  </label>
                  <input
                    id="pg-area"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Talwandi"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 rounded-xl bg-[#e8faee] p-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pg-lat"
                    className="block text-[11px] font-semibold text-[#0f5129]"
                  >
                    Map pin Latitude
                  </label>
                  <input
                    id="pg-lat"
                    type="number"
                    step="any"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="e.g. 25.1825"
                    className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pg-lng"
                    className="block text-[11px] font-semibold text-[#0f5129]"
                  >
                    Map pin Longitude
                  </label>
                  <input
                    id="pg-lng"
                    type="number"
                    step="any"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="e.g. 75.8390"
                    className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Timings and meals */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">
              Timings and meals
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                {
                  id: "gate-opens",
                  label: "Gate opens",
                  val: gateOpens,
                  set: setGateOpens,
                  ph: "e.g. 6:00 AM",
                },
                {
                  id: "gate-closes",
                  label: "Gate closes",
                  val: gateCloses,
                  set: setGateCloses,
                  ph: "e.g. 11:00 PM",
                },
                {
                  id: "breakfast",
                  label: "Breakfast",
                  val: breakfast,
                  set: setBreakfast,
                  ph: "e.g. 7:30 to 9:30 AM",
                },
                {
                  id: "lunch",
                  label: "Lunch",
                  val: lunch,
                  set: setLunch,
                  ph: "e.g. 12:30 to 2:00 PM",
                },
                {
                  id: "dinner",
                  label: "Dinner",
                  val: dinner,
                  set: setDinner,
                  ph: "e.g. 7:30 to 9:30 PM",
                },
                {
                  id: "snacks",
                  label: "Snacks",
                  val: snacks,
                  set: setSnacks,
                  ph: "e.g. 5:00 PM",
                },
              ].map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={field.id}
                    className="block text-xs font-semibold text-gray-700"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="text"
                    value={field.val}
                    onChange={(e) => field.set(e.target.value)}
                    placeholder={field.ph}
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#157a3d] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Facilities */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-sm font-bold text-gray-900">Facilities</h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {FACILITY_CHIPS.map((chip) => {
                const active = facilities.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleFacility(chip)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#157a3d] text-white"
                        : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
