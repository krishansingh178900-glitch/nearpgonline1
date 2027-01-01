import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  ActionResult,
  AdminPG,
  AdminStats,
  ApplicationPayload,
  CounsellingPayload,
  GenderType,
  Hostel,
  HostelFilters,
  HostelListResult,
  RoomTierInput,
  StudentFilters,
  StudentListResult,
  StudentRequest,
  StudentRequestStatus,
  StudentRequestType,
  VisitRequestPayload,
} from "./types";

export type {
  ActionResult,
  AdminPG,
  AdminStats,
  ApplicationPayload,
  CounsellingPayload,
  FoodType,
  GenderType,
  Hostel,
  HostelFilters,
  HostelListResult,
  RoomTierInput,
  RoomType,
  SortOption,
  StudentFilters,
  StudentListResult,
  StudentRequest,
  StudentRequestStatus,
  StudentRequestType,
  VisitRequestPayload,
} from "./types";

interface DbHostelRow {
  id: string;
  slug: string;
  name: string;
  type: GenderType;
  owner_name: string;
  owner_mobile: string;
  description: string;
  address: string;
  city: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
  gate_opens: string;
  gate_closes: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  facilities: string[] | null;
  is_live: boolean;
  status: "draft" | "published";
  created_at: string;
  hostel_photos?: { url: string; sort_order: number }[];
  room_types?: { sharing_type: string; monthly_price: number }[];
}

function mapDbHostelToPublic(row: DbHostelRow): Hostel {
  const photos = (row.hostel_photos ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((p) => p.url);

  const rooms = row.room_types ?? [];
  const prices: Hostel["prices"] = {};
  let minPrice = 0;

  for (const r of rooms) {
    const lower = r.sharing_type.toLowerCase();
    if (lower.includes("single")) prices.single = r.monthly_price;
    else if (lower.includes("double")) prices.double = r.monthly_price;
    else if (lower.includes("triple")) prices.triple = r.monthly_price;

    if (minPrice === 0 || r.monthly_price < minPrice) {
      minPrice = r.monthly_price;
    }
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    area: row.area,
    address: row.address,
    gender: row.type,
    startingPrice: minPrice,
    prices,
    images: photos,
    highlights: (row.facilities ?? []).slice(0, 4),
    facilities: row.facilities ?? [],
    timings: {
      gateEntry:
        row.gate_opens && row.gate_closes
          ? `${row.gate_opens} to ${row.gate_closes}`
          : "Not specified",
      breakfast: row.breakfast || "Not specified",
      lunch: row.lunch || "Not specified",
      dinner: row.dinner || "Not specified",
      lateReturn: "Warden approval needed",
    },
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Fetch live, published hostels matching the given filters.
 */
export async function getHostels(
  filters: HostelFilters = {}
): Promise<HostelListResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return { hostels: [], total: 0 };

  let query = supabase
    .from("hostels")
    .select("*, hostel_photos(url, sort_order), room_types(sharing_type, monthly_price)")
    .eq("is_live", true)
    .eq("status", "published");

  const citySearch = filters.city || filters.location;
  if (citySearch) {
    const term = `%${citySearch.trim()}%`;
    query = query.or(`city.ilike.${term},area.ilike.${term},name.ilike.${term}`);
  }

  if (filters.gender) {
    query = query.eq("type", filters.gender);
  }

  if (filters.facilities && filters.facilities.length > 0) {
    query = query.contains("facilities", filters.facilities);
  }

  const { data, error } = await query;
  if (error || !data) return { hostels: [], total: 0 };

  let mapped = (data as DbHostelRow[]).map(mapDbHostelToPublic);

  if (filters.maxBudget) {
    mapped = mapped.filter(
      (h) => h.startingPrice === 0 || h.startingPrice <= filters.maxBudget!
    );
  }

  if (filters.roomType && filters.roomType.length > 0) {
    mapped = mapped.filter((h) =>
      filters.roomType!.some((rt) => {
        if (rt === "Single") return h.prices.single !== undefined;
        if (rt === "Double") return h.prices.double !== undefined;
        if (rt === "Triple") return h.prices.triple !== undefined;
        return false;
      })
    );
  }

  if (filters.sort === "lowest_price") {
    mapped.sort((a, b) => a.startingPrice - b.startingPrice);
  } else if (filters.sort === "highest_price") {
    mapped.sort((a, b) => b.startingPrice - a.startingPrice);
  }

  return {
    hostels: mapped,
    total: mapped.length,
  };
}

/**
 * Fetch a single live, published hostel by its URL slug.
 */
export async function getHostelBySlug(slug: string): Promise<Hostel | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("hostels")
    .select("*, hostel_photos(url, sort_order), room_types(sharing_type, monthly_price)")
    .eq("slug", slug)
    .eq("is_live", true)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;
  return mapDbHostelToPublic(data as DbHostelRow);
}

async function resolveHostelIdBySlug(slug?: string): Promise<string | null> {
  if (!slug) return null;
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("hostels")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  return data?.id ?? null;
}

/**
 * Submit a hostel application.
 */
export async function submitApplication(
  data: ApplicationPayload
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const hostelId = await resolveHostelIdBySlug(data.hostelSlug);

  const { error } = await supabase.from("student_requests").insert({
    name: data.fullName,
    mobile: data.mobile,
    hostel_id: hostelId,
    type: "Apply",
    referral_code: data.referralCode ?? null,
    consent: data.consent,
    status: "Pending",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    message: "Application submitted! Our team will contact you shortly.",
  };
}

/**
 * Submit a hostel visit request.
 */
export async function submitVisitRequest(
  data: VisitRequestPayload
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const hostelId = await resolveHostelIdBySlug(data.hostelSlug);

  const { error } = await supabase.from("student_requests").insert({
    name: data.fullName,
    mobile: data.mobile,
    hostel_id: hostelId,
    type: "Visit",
    preferred_date: data.preferredDate,
    preferred_time: data.preferredTime,
    referral_code: data.referralCode ?? null,
    consent: true,
    status: "Pending",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    message: "Visit request submitted! Our team will call to confirm.",
  };
}

/**
 * Submit a free counselling request.
 */
export async function submitCounselling(
  data: CounsellingPayload
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase.from("student_requests").insert({
    name: data.fullName,
    mobile: data.mobile,
    hostel_id: null,
    type: "Counselling",
    referral_code: data.referralCode ?? null,
    consent: data.consent,
    status: "Pending",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    message: "Counselling request submitted! A counsellor will call you soon.",
  };
}

/* ---------------- Admin Data Functions ---------------- */

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return {
      totalPGs: 0,
      addedThisMonth: 0,
      studentRequests: 0,
      requestsThisWeek: 0,
      completedAdmissions: 0,
      completionRate: 0,
    };
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [pgsRes, pgsMonthRes, reqsRes, reqsWeekRes, completedRes] =
    await Promise.all([
      supabase.from("hostels").select("id", { count: "exact", head: true }),
      supabase
        .from("hostels")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfMonth),
      supabase
        .from("student_requests")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("student_requests")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfWeek),
      supabase
        .from("student_requests")
        .select("id", { count: "exact", head: true })
        .eq("admission_completed", true),
    ]);

  const totalPGs = pgsRes.count ?? 0;
  const addedThisMonth = pgsMonthRes.count ?? 0;
  const studentRequests = reqsRes.count ?? 0;
  const requestsThisWeek = reqsWeekRes.count ?? 0;
  const completedAdmissions = completedRes.count ?? 0;
  const completionRate =
    studentRequests > 0
      ? Math.round((completedAdmissions / studentRequests) * 100)
      : 0;

  return {
    totalPGs,
    addedThisMonth,
    studentRequests,
    requestsThisWeek,
    completedAdmissions,
    completionRate,
  };
}

export async function getStudents(
  filters: StudentFilters = {}
): Promise<StudentListResult> {
  const supabase = createSupabaseBrowserClient();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 10;

  if (!supabase) {
    return { students: [], total: 0, page, totalPages: 1 };
  }

  let query = supabase
    .from("student_requests")
    .select("*, hostels(name)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.query) {
    const term = `%${filters.query.trim()}%`;
    query = query.or(
      `name.ilike.${term},mobile.ilike.${term},referral_code.ilike.${term}`
    );
  }

  if (filters.type && filters.type !== "All") {
    query = query.eq("type", filters.type);
  }

  if (filters.status && filters.status !== "All") {
    query = query.eq("status", filters.status);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error || !data) {
    return { students: [], total: 0, page, totalPages: 1 };
  }

  const students: StudentRequest[] = data.map((row: Record<string, unknown>) => {
    const hostelRel = row.hostels as { name?: string } | null;
    return {
      id: String(row.id),
      name: String(row.name),
      phone: String(row.mobile),
      hostelName: hostelRel?.name ?? undefined,
      type: row.type as StudentRequestType,
      referralCode: row.referral_code ? String(row.referral_code) : undefined,
      date: new Date(String(row.created_at)).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
      counselling: row.type === "Counselling",
      status: row.status as StudentRequestStatus,
    };
  });

  const total = count ?? students.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return { students, total, page, totalPages };
}

export async function updateStudentStatus(
  id: string,
  status: StudentRequestStatus
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase
    .from("student_requests")
    .update({
      status,
      admission_completed: status === "Completed",
    })
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function getPGs(): Promise<AdminPG[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("hostels")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return (data as DbHostelRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.type,
    ownerName: row.owner_name,
    ownerMobile: row.owner_mobile,
    description: row.description,
    address: row.address,
    city: row.city,
    area: row.area,
    lat: row.latitude ?? undefined,
    lng: row.longitude ?? undefined,
    gateOpens: row.gate_opens,
    gateCloses: row.gate_closes,
    breakfast: row.breakfast,
    lunch: row.lunch,
    dinner: row.dinner,
    snacks: row.snacks,
    facilities: row.facilities ?? [],
    photos: [],
    isLive: row.is_live,
    status: row.status,
  }));
}

async function generateUniqueSlug(baseName: string): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const base = slugify(baseName) || "hostel";
  if (!supabase) return base;

  let candidate = base;
  let counter = 2;

  while (true) {
    const { data } = await supabase
      .from("hostels")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();

    if (!data) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function createPG(
  data: Omit<AdminPG, "id" | "slug">
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const slug = await generateUniqueSlug(data.name);

  const { data: inserted, error } = await supabase
    .from("hostels")
    .insert({
      slug,
      name: data.name,
      type: data.type,
      owner_name: data.ownerName,
      owner_mobile: data.ownerMobile,
      description: data.description,
      address: data.address,
      city: data.city,
      area: data.area,
      latitude: data.lat ?? null,
      longitude: data.lng ?? null,
      gate_opens: data.gateOpens,
      gate_closes: data.gateCloses,
      breakfast: data.breakfast,
      lunch: data.lunch,
      dinner: data.dinner,
      snacks: data.snacks,
      facilities: data.facilities,
      is_live: data.isLive,
      status: data.status,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return { ok: false, error: error?.message ?? "Failed to create PG." };
  }

  if (data.photos.length > 0) {
    const photoRows = data.photos.map((url, idx) => ({
      hostel_id: inserted.id,
      url,
      sort_order: idx,
    }));
    await supabase.from("hostel_photos").insert(photoRows);
  }

  return { ok: true, message: inserted.id };
}

export async function updatePG(
  id: string,
  data: Partial<AdminPG>
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const payload: Record<string, unknown> = {};
  if (data.name !== undefined) payload.name = data.name;
  if (data.type !== undefined) payload.type = data.type;
  if (data.isLive !== undefined) payload.is_live = data.isLive;
  if (data.status !== undefined) payload.status = data.status;

  const { error } = await supabase
    .from("hostels")
    .update(payload)
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function deletePG(id: string): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase.from("hostels").delete().eq("id", id);
  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function saveRooms(
  pgId: string,
  rooms: RoomTierInput[]
): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  await supabase.from("room_types").delete().eq("hostel_id", pgId);

  if (rooms.length > 0) {
    const rows = rooms.map((r) => ({
      hostel_id: pgId,
      sharing_type: r.sharingType,
      total_rooms: r.totalRooms,
      total_beds: r.totalBeds,
      available_beds: r.availableBeds,
      monthly_price: r.monthlyPrice,
      deposit: r.deposit,
    }));

    const { error } = await supabase.from("room_types").insert(rows);
    if (error) {
      return { ok: false, error: error.message };
    }
  }

  return { ok: true };
}

export async function uploadPhoto(file: File): Promise<ActionResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from("hostel-photos")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { ok: false, error: error.message };
  }

  const { data } = supabase.storage
    .from("hostel-photos")
    .getPublicUrl(filePath);

  return { ok: true, message: data.publicUrl };
}
