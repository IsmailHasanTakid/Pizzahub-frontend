
import { createAuthClient } from "better-auth/react";
import {
    inferAdditionalFields,
    jwtClient,
} from "better-auth/client/plugins";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_APP_URL,

    plugins: [
        inferAdditionalFields({
            user: {
                role: {
                    type: "string",
                    required: false,
                },
                isBlocked: {
                    type: "boolean",
                    required: false,
                },
                subscriptionPlan: {
                    type: "string",
                    required: false,
                },
            },
        }),

        jwtClient(),
    ],
});

export const {
    useSession,
    signIn,
    signUp,
    signOut,
} = authClient;
