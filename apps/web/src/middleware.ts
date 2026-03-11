import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const jwtSecret = process.env.JWT_SECRET;
  const sitePassword = process.env.SITE_PASSWORD;

  // Site-wide password protection (skip for the auth page/API itself)
  if (sitePassword && jwtSecret) {
    const isSiteAuthPath =
      pathname.startsWith('/site-auth') ||
      pathname.startsWith('/api/site-auth') ||
      pathname.startsWith('/api/');

    if (!isSiteAuthPath) {
      const siteAuthToken = request.cookies.get('site-auth')?.value;
      let siteAuthValid = false;

      if (siteAuthToken) {
        try {
          const secret = new TextEncoder().encode(jwtSecret);
          const { payload } = await jwtVerify(siteAuthToken, secret);
          siteAuthValid = payload.siteAuth === true;
        } catch {
          siteAuthValid = false;
        }
      }

      if (!siteAuthValid) {
        const url = new URL('/site-auth', request.url);
        url.searchParams.set('from', pathname);
        return NextResponse.redirect(url);
      }
    }
  }

  // Per-user auth for protected routes
  const isProtectedRoute =
    pathname.startsWith('/home') || pathname.startsWith('/settings');

  if (isProtectedRoute) {
    const token = request.cookies.get('doiing-token')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (!jwtSecret) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const secret = new TextEncoder().encode(jwtSecret);
      await jwtVerify(token, secret);
      return NextResponse.next();
    } catch {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('doiing-token');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
