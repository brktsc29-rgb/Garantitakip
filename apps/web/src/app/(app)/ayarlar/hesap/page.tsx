import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapProfileRow } from "@/lib/mappers";
import { AccountSettingsForm } from "@/components/settings/account-settings-form";
import { DeleteAccountCard } from "@/components/settings/delete-account-card";

export default async function HesapAyarlariPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profileRow } = await supabase.from("profiles").select("*").eq("id", user!.id).single();

  return (
    <div className="flex flex-col gap-6">
      <AccountSettingsForm profile={mapProfileRow(profileRow!)} />
      <DeleteAccountCard />
    </div>
  );
}
