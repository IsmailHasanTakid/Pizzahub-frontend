import { NextResponse } from "next/server";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const fail = (message: string, status: number) =>
    NextResponse.json({ success: false, message }, { status });

export async function POST(req: Request) {
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
        return fail("Image upload is not configured.", 500);
    }

    let form: FormData;
    try {
        form = await req.formData();
    } catch {
        return fail("Invalid upload request.", 400);
    }

    const file = form.get("image");

    if (!(file instanceof File)) {
        return fail("No image was provided.", 400);
    }
    if (!ALLOWED.includes(file.type)) {
        return fail("Only JPG, PNG or WEBP images are allowed.", 400);
    }
    if (file.size > MAX_BYTES) {
        return fail("Image must be smaller than 4MB.", 400);
    }

    try {
        const buffer = Buffer.from(await file.arrayBuffer());

        const body = new URLSearchParams();
        body.append("key", apiKey);
        body.append("image", buffer.toString("base64"));

        const res = await fetch("https://api.imgbb.com/1/upload", {
            method: "POST",
            body,
        });

        const json = await res.json().catch(() => null);

        if (!res.ok || !json?.success || !json?.data?.url) {
            return fail(json?.error?.message || "Image upload failed.", 502);
        }

        return NextResponse.json({ success: true, url: json.data.url as string });
    } catch (error) {
        console.error("Upload route error:", error);
        return fail("Image upload failed.", 500);
    }
}