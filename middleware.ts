import { NextResponse, type NextRequest } from "next/server";

const isDanHabib = (host: string | null) =>
  /(^|\.)danhabib\.dev$/.test((host ?? "").split(":")[0]);

/**
 * danhabib.dev sert la variante /dan de chaque page (mêmes contenus, titres « Dan Habib ») :
 * « / » → /dan, « /projets/x » → /dan/projets/x. Ailleurs, /dan… renvoie à l'adresse normale.
 */
export function middleware(request: NextRequest) {
  const dan = isDanHabib(request.headers.get("host"));
  const { pathname } = request.nextUrl;
  const url = request.nextUrl.clone();
  if (dan && (pathname === "/" || pathname.startsWith("/projets/"))) {
    url.pathname = pathname === "/" ? "/dan" : `/dan${pathname}`;
    return NextResponse.rewrite(url);
  }
  if (!dan && (pathname === "/dan" || pathname.startsWith("/dan/"))) {
    url.pathname = pathname.slice("/dan".length) || "/";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/dan", "/dan/:path*", "/projets/:path*"] };
