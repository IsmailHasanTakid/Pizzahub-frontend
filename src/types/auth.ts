
export type Role = "customer" | "vendor" | "admin";

export interface NavLink {
    label: string;
    href: string;
    roles?: Role[];
}
