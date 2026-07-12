import { z } from "zod";
import { currencySchema } from "./common";

export const updateProfileSchema = z.object({
  fullName: z.string().min(1).max(255).optional(),
  timezone: z.string().min(1).optional(),
  locale: z.string().min(2).max(10).optional(),
  defaultCurrency: currencySchema.optional(),
  defaultWarrantyMonths: z.number().int().positive().max(600).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const deleteAccountSchema = z.object({
  confirmationText: z.literal("HESABIMI SİL"),
});
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
