export const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount || 0);

export const formatDate = (date?: string | null) => {
    if (!date) return "N/A";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};


export const formatDateOnly = (date?: string | null) => {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return formatDate(date);

    return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    });
};

export const getCustomerName = (
    customer?: { name?: string; email?: string } | null
) =>
    customer?.name && customer.name.toLowerCase() !== "customer"
        ? customer.name
        : customer?.email?.split("@")[0] || "Customer";