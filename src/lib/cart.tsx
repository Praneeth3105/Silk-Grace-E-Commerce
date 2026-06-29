import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./products";
import { useCatalog } from "./catalog";

type CartItem = { id: string; qty: number };

type CartCtx = {
  cart: CartItem[];
  wishlist: string[];
  addToCart: (id: string, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  toggleWishlist: (id: string) => void;
  isWished: (id: string) => boolean;
  cartCount: number;
  wishCount: number;
  cartItems: Array<CartItem & { product: Product }>;
  subtotal: number;
  clearCart: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

const KEY_CART = "maaya.cart";
const KEY_WISH = "maaya.wish";

export function CartProvider({ children }: { children: ReactNode }) {
  const { getProduct } = useCatalog();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const c = localStorage.getItem(KEY_CART);
      const w = localStorage.getItem(KEY_WISH);
      if (c) setCart(JSON.parse(c));
      if (w) setWishlist(JSON.parse(w));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) localStorage.setItem(KEY_CART, JSON.stringify(cart)); }, [cart, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(KEY_WISH, JSON.stringify(wishlist)); }, [wishlist, hydrated]);

  const addToCart = useCallback((id: string, qty = 1) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === id);
      if (ex) return prev.map(i => i.id === id ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { id, qty }];
    });
  }, []);
  const removeFromCart = useCallback((id: string) => setCart(p => p.filter(i => i.id !== id)), []);
  const updateQty = useCallback((id: string, qty: number) => {
    setCart(p => qty <= 0 ? p.filter(i => i.id !== id) : p.map(i => i.id === id ? { ...i, qty } : i));
  }, []);
  const toggleWishlist = useCallback((id: string) => {
    setWishlist(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }, []);
  const isWished = useCallback((id: string) => wishlist.includes(id), [wishlist]);
  const clearCart = useCallback(() => setCart([]), []);

  const cartItems = useMemo(
    () => cart.map(i => ({ ...i, product: getProduct(i.id)! })).filter(i => i.product),
    [cart, getProduct]
  );
  const subtotal = useMemo(() => cartItems.reduce((s, i) => s + i.product.price * i.qty, 0), [cartItems]);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const wishCount = wishlist.length;

  return (
    <Ctx.Provider value={{ cart, wishlist, addToCart, removeFromCart, updateQty, toggleWishlist, isWished, cartCount, wishCount, cartItems, subtotal, clearCart }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};
