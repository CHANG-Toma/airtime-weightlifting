import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "aw-session";

/** Garde légère : présence cookie session sur le dashboard (vérif HMAC côté layouts). */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/mon-espace";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
