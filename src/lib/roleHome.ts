export const roleHome = (role?: string | null) => {
    if (role === "admin") return "/admin/dashboard";
    if (role === "vendor") return "/vendor/dashboard";
    return "/customer/dashboard";
};