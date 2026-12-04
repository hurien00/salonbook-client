import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db('salonbookdb');

/**
 * The auth server URL. Keep this in sync with the Express server's
 * BETTER_AUTH_URL / CLIENT_URL so cookies and callbacks resolve correctly.
 */
export const authBaseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.CLIENT_URL ||
  'http://localhost:3000';

/**
 * JWT issuer/audience are deliberately fixed values (not URLs) so the
 * Next.js auth server and the Express API agree even when they are hosted
 * on different domains. Override both sides together via env vars.
 */
export const jwtIssuer = process.env.JWT_ISSUER || 'salonbook';
export const jwtAudience = process.env.JWT_AUDIENCE || 'salonbook-api';
export const jwtExpiration = process.env.JWT_EXPIRATION || '15m';

export const auth = betterAuth({

  baseURL: authBaseURL,
  secret: process.env.BETTER_AUTH_SECRET,

  user: {
       additionalFields: {
          role: {
              type: "string",
              required: false,
              defaultValue: "customer",
              // Public signup must never be able to choose a role.
              input: false,
            },
          phone: {
              type: "string",
              required: false,
              input: true,
            },
          isBlocked: {
              type: "boolean",
              required: false,
              defaultValue: false,
              input: false,
            }
        }
    },
     emailAndPassword: { 
    enabled: true, 
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  /**
   * Public signup always creates a customer. Admin accounts must be
   * provisioned separately through trusted server/database tooling.
   */
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "customer",
          },
        }),
      },
    },
    session: {
      create: {
        // Reject sign-in (email/password or Google) for blocked accounts before
        // a usable session is ever issued.
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if ((user as { isBlocked?: boolean } | null)?.isBlocked) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Please contact the salon administrator.",
              code: "BLOCKED_USER",
            });
          }
        },
      },
    },
  },
  socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },
  plugins: [
    /**
     * Issues short-lived JWTs (GET /api/auth/token) and exposes the JWKS
     * used by the Express API to verify `Authorization: Bearer <token>`.
     */
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        expirationTime: jwtExpiration,
      },
    }),
  ],
 database: mongodbAdapter(db, {
    client,
  }),
});
