import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db('salonbookdb');

export const auth = betterAuth({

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
  },
  socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },
 database: mongodbAdapter(db, {
    client,
  }),
});