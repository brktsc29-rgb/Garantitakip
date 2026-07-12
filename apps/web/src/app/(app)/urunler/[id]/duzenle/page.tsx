import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProductDetail } from "@/server/services/product-service";
import { ProductEditForm } from "@/components/products/product-edit-form";

export default async function UrunDuzenlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const product = await getProductDetail(supabase, id);

  if (!product) {
    notFound();
  }

  const { data: categories } = await supabase.from("categories").select("id, name").order("name");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">Ürünü Düzenle</h1>
      <ProductEditForm product={product} categories={categories ?? []} />
    </div>
  );
}
