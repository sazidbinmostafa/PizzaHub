import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("PizzaHub");

export const auth = betterAuth({
    // Database 
    database: mongodbAdapter(db, {
        client,
    }),
    plugins: [
        jwt(), 
    ],
    session: {
        cookieCache: {
            enabled: true,
            strategy: "jwt",
            maxAge: 7 * 24 * 60 * 60,
        }
    },

    // Enabled Methods
    emailAndPassword: {
        enabled: true,
    },
    // Social Methods
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    // Account Linking
    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ["google"],
            requireLocalEmailVerified: false,
        },
    },
    // User Data Fields
    user: {
        modelName: "users",
        additionalFields: {
            role: {
                type: ["customer", "vendor", "admin"],
                required: false,
                defaultValue: "customer",
                input: true,
            },

            isBlocked: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
        },
    },
});