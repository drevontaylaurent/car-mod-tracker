import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  if (!tokenHash || (type !== "email" && type !== "magiclink" && type !== "signup")) {
    return NextResponse.redirect(new URL("/login?error=invalid-link", request.url));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (error || !data.session) {
      if (process.env.NODE_ENV === "development") {
        console.error("Quick Access verification failed.", error);
      }
      return NextResponse.redirect(new URL("/login?error=invalid-link", request.url));
    }

    (await cookies()).delete("password-recovery-session");
    return NextResponse.redirect(new URL("/garage", request.url));
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Quick Access verification failed.", error);
    }
    return NextResponse.redirect(new URL("/login?error=invalid-link", request.url));
  }
}
