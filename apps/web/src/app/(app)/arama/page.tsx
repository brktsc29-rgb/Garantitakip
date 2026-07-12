import { SearchPageClient } from "@/components/products/search-page-client";

export default function AramaPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Ara</h1>
      <SearchPageClient />
    </div>
  );
}
