import { getHostels } from "@/lib/data";
import type {
  FoodType,
  GenderType,
  HostelFilters,
  RoomType,
  SortOption,
} from "@/lib/data";
import { SearchClient } from "@/components/SearchClient";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getString(
  val: string | string[] | undefined
): string | undefined {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] : undefined;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;

  const city = getString(params.city);
  const location = getString(params.location);
  const maxBudgetRaw = getString(params.maxBudget);
  const roomTypeRaw = getString(params.roomType);
  const genderRaw = getString(params.gender);
  const foodRaw = getString(params.food);
  const facilitiesRaw = getString(params.facilities);
  const sortRaw = getString(params.sort);

  const filters: HostelFilters = {
    city,
    location,
    maxBudget: maxBudgetRaw ? Number(maxBudgetRaw) : undefined,
    roomType: roomTypeRaw
      ? (roomTypeRaw.split(",").filter(Boolean) as RoomType[])
      : undefined,
    gender:
      genderRaw === "Boys" || genderRaw === "Girls" || genderRaw === "Co-ed"
        ? (genderRaw as GenderType)
        : undefined,
    food: foodRaw
      ? (foodRaw.split(",").filter(Boolean) as FoodType[])
      : undefined,
    facilities: facilitiesRaw
      ? facilitiesRaw.split(",").filter(Boolean)
      : undefined,
    sort:
      sortRaw === "lowest_price" ||
      sortRaw === "highest_price" ||
      sortRaw === "newest"
        ? (sortRaw as SortOption)
        : "lowest_price",
  };

  const { hostels, total } = await getHostels(filters);

  return (
    <SearchClient
      initialHostels={hostels}
      initialTotal={total}
      initialFilters={filters}
    />
  );
}
