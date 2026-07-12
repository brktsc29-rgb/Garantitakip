import { NextResponse } from "next/server";
import type { ApiResponse } from "@garantitakip/types";
import { ApiError } from "./errors";

export function apiOk<T>(data: T, init?: ResponseInit): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ data, error: null }, init);
}

/**
 * Route handler'larda try/catch'te çağrılır. Beklenen ApiError'ları doğru
 * durum koduyla, beklenmeyen hataları ise INTERNAL_ERROR olarak, teknik
 * detayı dışarı sızdırmadan (yalnızca sunucu loguna yazarak) döner.
 */
export function apiError(error: unknown): NextResponse<ApiResponse<never>> {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { data: null, error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status },
    );
  }

  // eslint-disable-next-line no-console
  console.error("[api] beklenmeyen hata:", error);
  return NextResponse.json(
    {
      data: null,
      error: { code: "INTERNAL_ERROR", message: "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.", details: null },
    },
    { status: 500 },
  );
}
