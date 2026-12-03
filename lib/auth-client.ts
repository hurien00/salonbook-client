import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"
import type { auth } from "./auth"
import { clearAuthToken, getAuthToken, setAuthToken } from "./auth-token"


export const authClient = createAuthClient({
  // `BETTER_AUTH_URL` is server-only; expose the public variant when the auth
  // server is hosted on a different origin. Otherwise the client falls back to
  // the current origin automatically.
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || process.env.BETTER_AUTH_URL,
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  fetchOptions: {
    onSuccess: (context) => {
      // The JWT plugin attaches the signed token to session responses.
      const token = context.response.headers.get("set-auth-jwt")
      if (token) {
        setAuthToken(token)
      }

      const url =
        typeof context.request.url === "string"
          ? context.request.url
          : context.request.url.toString()

      // Never let a token from a previous account survive sign-out or a new
      // sign-in/sign-up. A fresh token is fetched on demand afterwards.
      if (
        url.includes("/sign-out") ||
        url.includes("/sign-in") ||
        url.includes("/sign-up")
      ) {
        clearAuthToken()
      }
    },
  },
})

let inflightTokenRequest: Promise<string | null> | null = null

/**
 * Return a cached JWT or ask the auth server for a fresh one.
 * Resolves to `null` when the visitor is not signed in.
 */
export async function fetchAuthToken(options: { force?: boolean } = {}): Promise<string | null> {
  // Never fetch or cache tokens during SSR: there is no user session cookie
  // context and module state is shared between requests.
  if (typeof window === 'undefined') return null

  if (!options.force) {
    const cached = getAuthToken()
    if (cached) return cached
  }

  if (inflightTokenRequest) return inflightTokenRequest

  inflightTokenRequest = (async () => {
    try {
      const result = await authClient.$fetch<{ token: string }>("/token", {
        method: "GET",
        cache: "no-store",
      })

      if (result.error || !result.data?.token) {
        clearAuthToken()
        return null
      }

      setAuthToken(result.data.token)
      return result.data.token
    } catch {
      clearAuthToken()
      return null
    } finally {
      inflightTokenRequest = null
    }
  })()

  return inflightTokenRequest
}

export const { signIn, signUp, signOut, useSession } = authClient;
