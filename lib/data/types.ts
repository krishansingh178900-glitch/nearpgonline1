export type GenderType = "Boys" | "Girls" | "Co-ed";
export type RoomType = "Single" | "Double" | "Triple";
export type FoodType = "Veg" | "Non-veg" | "Meals included";
export type SortOption = "lowest_price" | "highest_price" | "newest";

export interface Hostel {
  id: string;
  slug: string;
  name: string;
  city: string;
  area: string;
  address: string;
  landmark?: string;
  gender: GenderType;
  startingPrice: number;
  prices: {
    single?: number;
    double?: number;
    triple?: number;
  };
  images: string[];
  highlights: string[];
  facilities: string[];
  timings: {
    gateEntry: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    lateReturn: string;
  };
}

export interface HostelFilters {
  city?: string;
  location?: string;
  minBudget?: number;
  maxBudget?: number;
  roomType?: RoomType[];
  gender?: GenderType;
  food?: FoodType[];
  facilities?: string[];
  sort?: SortOption;
}

export interface HostelListResult {
  hostels: Hostel[];
  total: number;
}

export interface ApplicationPayload {
  hostelSlug?: string;
  fullName: string;
  mobile: string;
  referralCode?: string;
  consent: boolean;
}

export interface VisitRequestPayload {
  hostelSlug?: string;
  fullName: string;
  mobile: string;
  preferredDate: string;
  preferredTime: "Morning, 9 to 12" | "Afternoon, 12 to 4" | "Evening, 4 to 7";
  referralCode?: string;
}

export interface CounsellingPayload {
  fullName: string;
  mobile: string;
  referralCode?: string;
  consent: boolean;
}

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

/* ---------------- Admin Types ---------------- */

export type StudentRequestType = "Visit" | "Apply" | "Counselling";
export type StudentRequestStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface AdminStats {
  totalPGs: number;
  addedThisMonth: number;
  studentRequests: number;
  requestsThisWeek: number;
  completedAdmissions: number;
  completionRate: number;
}

export interface StudentRequest {
  id: string;
  name: string;
  phone: string;
  hostelName?: string;
  type: StudentRequestType;
  referralCode?: string;
  date: string;
  counselling: boolean;
  status: StudentRequestStatus;
}

export interface StudentFilters {
  query?: string;
  hostel?: string;
  type?: StudentRequestType | "All";
  status?: StudentRequestStatus | "All";
  page?: number;
  pageSize?: number;
}

export interface StudentListResult {
  students: StudentRequest[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminPG {
  id: string;
  slug: string;
  name: string;
  type: GenderType;
  ownerName: string;
  ownerMobile: string;
  description: string;
  address: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  gateOpens: string;
  gateCloses: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  facilities: string[];
  photos: string[];
  isLive: boolean;
  status: "draft" | "published";
}

export interface RoomTierInput {
  id: string;
  sharingType: string;
  totalRooms: number;
  totalBeds: number;
  availableBeds: number;
  monthlyPrice: number;
  deposit: number;
}

