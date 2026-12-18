import { NextResponse } from "next/server";
import { getAdminCookieOptions } from "@/lib/security/auth";

export async function POST() {
  const response = NextResponse.json({ data: { loggedOut: true } });
  response.cookies.set({
    ...getAdminCookieOptions(0),
    value: "",
  });
  return response;
}
