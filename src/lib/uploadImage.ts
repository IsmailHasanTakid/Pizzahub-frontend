export async function uploadToImgBB(file: File): Promise<string> {
    const form = new FormData();
    form.append("image", file);

    let res: Response;
    try {
        res = await fetch("/api/upload", { method: "POST", body: form });
    } catch {
        throw new Error("Cannot reach the server.");
    }

    const json = await res.json().catch(() => null);

    if (!res.ok || !json?.url) {
        throw new Error(json?.message || "Image upload failed.");
    }

    return json.url as string;
}