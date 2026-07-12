export type ProductSort =
  | "newest"
  | "oldest"
  | "warranty_ending_soon"
  | "name_asc"
  | "purchase_date_desc"
  | "price_desc"
  | "price_asc";

/** eslint-disable-next-line @typescript-eslint/no-explicit-any */
export function applyProductSort<T extends { order: (...args: any[]) => T }>(query: T, sort: ProductSort): T {
  switch (sort) {
    case "oldest":
      return query.order("created_at", { ascending: true });
    case "warranty_ending_soon":
      return query.order("warranty_end_date", { ascending: true, nullsFirst: false });
    case "name_asc":
      return query.order("product_name", { ascending: true });
    case "purchase_date_desc":
      return query.order("purchase_date", { ascending: false, nullsFirst: false });
    case "price_desc":
      return query.order("purchase_price", { ascending: false, nullsFirst: false });
    case "price_asc":
      return query.order("purchase_price", { ascending: true, nullsFirst: false });
    case "newest":
    default:
      return query.order("created_at", { ascending: false });
  }
}
