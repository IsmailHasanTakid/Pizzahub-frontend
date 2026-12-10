import type { CartItem } from "@/lib/types";

const CART_KEY = "pizzaHub_cart";

// Get cart items
export const getCart = (): CartItem[] => {
    if (typeof window === "undefined") return [];

    try {
        const cart = localStorage.getItem(CART_KEY);
        return cart ? JSON.parse(cart) : [];
    } catch {
        return [];
    }
};

// Save cart items

export const saveCart = (items: CartItem[]) => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));

    // Notify the current tab about cart changes
    window.dispatchEvent(new Event("cart-updated"));
};


// Add item to cart
export const addToCart = (item: CartItem) => {
    const cart = getCart();

    const existingItem = cart.find(
        (cartItem) => cartItem.menuItemId === item.menuItemId
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(item);
    }

    saveCart(cart);
    return cart;
};


// Update item quantity
export const updateCartQuantity = (
    menuItemId: string,
    quantity: number
) => {
    const cart = getCart();

    const updatedCart = cart
        .map((item) =>
            item.menuItemId === menuItemId
                ? { ...item, quantity }
                : item
        )
        .filter((item) => item.quantity > 0);

    saveCart(updatedCart);
    return updatedCart;
};

// Remove item from cart
export const removeFromCart = (menuItemId: string) => {
    const cart = getCart().filter(
        (item) => item.menuItemId !== menuItemId
    );

    saveCart(cart);
    return cart;
};

// Clear entire cart
export const clearCart = () => {
    saveCart([]);
};
