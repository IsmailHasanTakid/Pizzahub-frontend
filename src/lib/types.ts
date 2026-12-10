
export type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface MenuItem {
    _id: string;
    itemName: string;
    category: string;
    description: string;
    price: number;
    location: string;
    images: string[];
    status: MenuStatus;
    createdAt?: string;
}

export interface OrderItem {
    menuItemId?: string;
    itemName: string;
    price: number;
    quantity: number;
    images?: string[];
}

export interface VendorOrder {
    _id: string;
    items: OrderItem[];
    customer?: {
        name?: string;
        email?: string;
        image?: string;
    } | null;
    totalAmount?: number;
    subtotal?: number;
    deliveryDate?: string;
    deliveryAddress?: string;
    message?: string;
    phone?: string;
    status: OrderStatus;
    createdAt?: string;
}

export interface VendorStats {
    totalMenuItems: number;
    activeMenuItems: number;
    pendingOrders: number;
    acceptedOrders: number;
    subscriptionPlan: "free" | "premium";
    subscriptionExpiresAt?: string | null;
    ordersByStatus?: Record<OrderStatus, number>;
    last7Days?: { date: string; orders: number }[];
}

export interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems?: number;
    totalOrders?: number;
}

export interface CartItem {
    menuItemId: string;
    itemName: string;
    price: number;
    quantity: number;
    image: string;
    vendorId: string;
    vendorName: string;
}

export interface Address {
    _id: string;
    fullName: string;
    phone: string;
    label: string;
    address: string;
    area: string;
    city: string;
    postalCode: string;
    isDefault: boolean;
}
