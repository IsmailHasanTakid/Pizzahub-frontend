
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

import { db, client } from "@/lib/mongodb";

export const auth = betterAuth({
    baseURL: process.env.NEXT_PUBLIC_APP_URL,

    secret: process.env.BETTER_AUTH_SECRET,

    // MongoDB Database
    database: mongodbAdapter(db, {
        client,
    }),
    emailAndPassword: {
        enabled: true,
    },
    // For Google Login
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
    },

    // User Additional Fields
    user: {
        additionalFields: {
            role: {
                type: "string",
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
            },

            subscriptionPlan: {
                type: "string",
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

    // Secure Role Assignment
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const role =
                        user.role === "vendor"
                            ? "vendor"
                            : "customer";

                    return {
                        data: {
                            ...user,
                            role,
                            isBlocked: false,
                            subscriptionPlan: "free",
                        },
                    };
                },
            },


            update: {
                before: async (data) => {
                    const {
                        role,
                        isBlocked,
                        subscriptionPlan,
                        subscriptionExpiresAt,
                        ...safeData
                    } = data;

                    return {
                        data: safeData,
                    };
                },
            },

        },
    },

    // JWT Plugin for Express Backend
    plugins: [
        jwt({
            jwt: {
                definePayload: ({ user }) => ({
                    email: user.email,
                    role: user.role,
                    isBlocked: user.isBlocked,
                }),
            },
        }),
    ],
});
