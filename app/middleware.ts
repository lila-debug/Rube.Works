import { clerkMiddleware } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const publicPaths = ['/', '/sign-in', '/sign-up', '/api/webhooks/clerk', '/api/webhooks/stripe']

function isPublic(path: string): boolean {
  return publicPaths.some((p) => path === p || path.startsWith(p + '/'))
}

export default clerkMiddleware(async (auth, req) => {
  const path = new URL(req.url).pathname

  if (!isPublic(path)) {
    await auth.protect()
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)',
    '/(api|trpc)(.*)',
  ],
}