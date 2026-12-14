import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("PizzaHub");

export const auth = betterAuth({
    // Database 
    database: mongodbAdapter(db, {
        client,
    }),

    // Enabled Methods
    emailAndPassword: {
        enabled: true,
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

            businessName: {
                type: "string",
                required: false,
                input: false,
            },

            subscriptionPlan: {
                type: ["free", "premium"],
                required: false,
                defaultValue: "free",
                input: false,
            },

            subscriptionExpiresAt: {
                type: "date",
                required: false,
                input: false,
            },
        },
    },
});