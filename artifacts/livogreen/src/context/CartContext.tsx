/**
 * context/CartContext.tsx — Global Shopping Cart State
 *
 * Manages the shopping cart for the entire app using React Context.
 * The cart is saved to the browser's localStorage so items persist
 * even when the user refreshes the page or closes the tab.
 *
 * Provides these values and functions to all components:
 *   items          → Array of all current cart items
 *   addItem()      → Add a product (or increase quantity if same size/flavor)
 *   removeItem()   → Remove a product from the cart by its id
 *   updateQuantity() → Change the quantity of an existing cart item
 *   clearCart()    → Empty the entire cart (called after checkout)
 *   total          → Total price (₹) of all items in the cart
 *   itemCount      → Total number of individual items in the cart
 *   isCartOpen     → Whether the cart drawer panel is currently visible
 *   setIsCartOpen  → Open or close the cart drawer panel
 *
 * Usage in any component:
 *   const { addItem, total, itemCount } = useCart();
 */
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { toast } from "@/hooks/use-toast";

export interface CartItem {
  id: string;
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  flavor?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem("livogreen-cart");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("livogreen-cart", JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: Omit<CartItem, "id">) => {
    setItems(current => {
      const existingItem = current.find(
        item => item.productId === newItem.productId && 
                item.size === newItem.size && 
                item.flavor === newItem.flavor
      );

      if (existingItem) {
        return current.map(item => 
          item.id === existingItem.id 
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }

      const id = `${newItem.productId}-${newItem.size || 'none'}-${newItem.flavor || 'none'}-${Date.now()}`;
      return [...current, { ...newItem, id }];
    });
    
    toast({
      title: "Added to Cart",
      description: `${newItem.name} has been added to your cart.`,
      duration: 3000,
    });
  };

  const removeItem = (id: string) => {
    setItems(current => current.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems(current => 
      current.map(item => item.id === id ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity, clearCart, total, itemCount, isCartOpen, setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
