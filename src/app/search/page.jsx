import { Suspense } from "react";
import { SearchResultsPage } from "@/components/search/SearchResultsPage";
import { CardGridSkeleton } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Search Food & Restaurants — FoodMate",
  description: "Search Pakistani dishes, restaurants, and home chefs on FoodMate.",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <CardGridSkeleton count={8} />
        </div>
      }
    >
      <SearchResultsPage />
    </Suspense>
  );
}
