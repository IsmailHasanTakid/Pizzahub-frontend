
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
                },
                isBlocked: {
                    type: "boolean",
                },
                subscriptionPlan: {
                    type: "string",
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
