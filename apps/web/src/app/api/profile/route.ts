import type { NextRequest } from "next/server";
import { updateProfileSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { mapProfileRow } from "@/lib/mappers";

export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if (error || !data) throw new ApiError("NOT_FOUND");
    return apiOk(mapProfileRow(data));
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const body = updateProfileSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: body.fullName,
        timezone: body.timezone,
        locale: body.locale,
        default_currency: body.defaultCurrency,
        default_warranty_months: body.defaultWarrantyMonths,
      })
      .eq("id", userId)
      .select("*")
      .single();

    if (error || !data) throw new ApiError("NOT_FOUND");
    return apiOk(mapProfileRow(data));
  } catch (error) {
    return apiError(error);
  }
}
