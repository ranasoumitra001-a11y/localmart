import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very
  // hard to debug issues with users being randomly logged out.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Protected routes - redirect to login if not authenticated
  const protectedPaths = ['/dashboard', '/seller', '/admin', '/checkout', '/orders', '/account', '/wishlist']
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path))

  if (!user && isProtectedPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // For authenticated users: fetch profile once for all checks below
  let userRole: string | null = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()  // safe: returns null instead of error when no row found

    if (profile) {
      userRole = profile.role ?? null
    } else {
      // Profile missing (trigger may have failed) — read role from auth metadata as fallback
      // and attempt to create the profile
      const metaRole = (user.user_metadata?.role as string) || 'customer'
      userRole = metaRole

      // Auto-create missing profile so future requests work normally
      await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email ?? '',
        full_name: (user.user_metadata?.full_name as string) || 'User',
        role: metaRole,
      }, { onConflict: 'id', ignoreDuplicates: true })
    }
  }

  // Auth pages - redirect to appropriate dashboard if already authenticated
  const authPaths = ['/login', '/register', '/forgot-password']
  const isAuthPath = authPaths.some(path => pathname.startsWith(path))

  if (user && isAuthPath) {
    const url = request.nextUrl.clone()
    if (userRole === 'seller') {
      url.pathname = '/seller'
    } else if (userRole === 'admin') {
      url.pathname = '/admin'
    } else {
      url.pathname = '/'
    }
    return NextResponse.redirect(url)
  }

  // Role-based access control
  if (user && userRole) {
    // Admin-only routes
    if (pathname.startsWith('/admin') && userRole !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }

    // Seller-only routes
    if (pathname.startsWith('/seller') && userRole !== 'seller' && userRole !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

