import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

type ApiOptions = Omit<RequestInit, "body" | "headers"> & {
    body?: unknown;
    headers?: Record<string, string>;
};

type Envelope = { success?: boolean; message?: string };

export async function apiFetch<T extends object = object>(
    path: string,
    options: ApiOptions = {}
): Promise<Envelope & T> {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
        throw new ApiError("Authentication required. Please sign in again.", 401);
    }

    const { body, headers, ...rest } = options;
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            ...rest,
            headers: {
                Authorization: `Bearer ${data.token}`,
                ...(body !== undefined && !isFormData
                    ? { "Content-Type": "application/json" }
                    : {}),
                ...headers,
            },
            body:
                body === undefined
                    ? undefined
                    : isFormData
                        ? (body as FormData)
                        : JSON.stringify(body),
        });
    } catch {
        throw new ApiError("Cannot reach the server. Please check your connection.", 0);
    }

    const result = (await response.json().catch(() => null)) as
        | (Envelope & T)
        | null;

    if (!response.ok || !result || result.success === false) {
        throw new ApiError(
            result?.message || "Request failed. Please try again.",
            response.status
        );
    }

    return result;
}

export const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;