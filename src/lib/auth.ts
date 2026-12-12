import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getOAuthState } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";

import { db, client } from "@/lib/mongodb";

export const auth = betterAuth({
    baseURL: process.env.NEXT_PUBLIC_APP_URL,
    secret: process.env.BETTER_AUTH_SECRET,

    database: mongodbAdapter(db, { client }),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
    },

    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
    },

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

    // Server-side password rule
    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            if (ctx.path !== "/sign-up/email") return;

            const password = ctx.body?.password;

            if (
                typeof password !== "string" ||
                password.length < 6 ||
                !/[A-Z]/.test(password) ||
                !/[a-z]/.test(password)
            ) {
                throw new APIError("BAD_REQUEST", {
                    message:
                        "Password must be at least 6 characters and include one uppercase and one lowercase letter.",
                });
            }
        }),
    },

    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    let role: "vendor" | "customer" =
                        user.role === "vendor" ? "vendor" : "customer";
                    let businessName = user.businessName as string | undefined;

                    // Google sign-up: use the role chosen on the sign-up page.
                    // Email sign-ups have no OAuth state, so this block is skipped for them.
                    try {
                        const state = (await getOAuthState()) as
                            | { role?: unknown; businessName?: unknown }
                            | null;

                        if (state?.role === "vendor") {
                            role = "vendor";

                            if (typeof state.businessName === "string") {
                                businessName = state.businessName.trim().slice(0, 80);
                            }
                        }
                    } catch {
                        // No OAuth state available, keep the defaults
                    }

                    return {
                        data: {
                            ...user,
                            role,
                            isBlocked: false,
                            subscriptionPlan: "free",
                            businessName: role === "vendor" ? businessName : undefined,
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
                        businessName,
                        ...safeData
                    } = data;

                    return { data: safeData };
                },
            },
        },

        session: {
            create: {
                before: async (session) => {
                    const userId = String(session.userId);

                    if (ObjectId.isValid(userId)) {
                        const dbUser = await db
                            .collection("user")
                            .findOne(
                                { _id: new ObjectId(userId) },
                                { projection: { isBlocked: 1 } }
                            );

                        if (dbUser?.isBlocked === true) {
                            throw new APIError("FORBIDDEN", {
                                message: "Your account has been blocked.",
                            });
                        }
                    }

                    return { data: session };
                },
            },
        },
    },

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