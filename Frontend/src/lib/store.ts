"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "./data";

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
  selectedMetal?: string;
  engraving?: string;
}

export interface GiftOptions {
  isGift: boolean;
  recipientName: string;
  message: string;
  giftWrap: boolean;
}

const DEFAULT_GIFT_OPTIONS: GiftOptions = {
  isGift: false,
  recipientName: "",
  message: "",
  giftWrap: true,
};

interface AyorStore {
  // Cart
  cart: CartItem[];
  addToCart: (
    product: Product,
    quantity?: number,
    size?: string,
    selectedMetal?: string,
    engraving?: string
  ) => void;
  removeFromCart: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getCartTotal: () => number;

  // Wishlist
  wishlist: string[]; // array of product slugs
  toggleWishlist: (slug: string) => void;
  isInWishlist: (slug: string) => boolean;

  // Recently Viewed
  recentlyViewed: string[]; // array of product slugs
  addRecentlyViewed: (slug: string) => void;

  // Compare (up to 3 products)
  compareSlugs: string[];
  toggleCompare: (slug: string) => { added: boolean; limitReached?: boolean };
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  isInCompare: (slug: string) => boolean;

  // Modals & Drawers
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  isSizeGuideOpen: boolean;
  openSizeGuide: () => void;
  closeSizeGuide: () => void;

  isStoreLocatorOpen: boolean;
  openStoreLocator: () => void;
  closeStoreLocator: () => void;

  // Gifting & Gift Note
  giftOptions: GiftOptions;
  setGiftOptions: (next: Partial<GiftOptions>) => void;
  clearGiftOptions: () => void;
}

export const useAryoraStore = create<AyorStore>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      recentlyViewed: [],
      compareSlugs: [],
      isCartOpen: false,
      isSearchOpen: false,
      isSizeGuideOpen: false,
      isStoreLocatorOpen: false,
      giftOptions: DEFAULT_GIFT_OPTIONS,

      addToCart: (product, quantity = 1, size, selectedMetal, engraving) => {
        set((state) => {
          const metal = selectedMetal || product.metal;
          const cleanEngraving = engraving?.trim() || undefined;
          const existingIndex = state.cart.findIndex(
            (item) =>
              item.product.id === product.id &&
              item.size === size &&
              item.selectedMetal === metal &&
              (item.engraving || undefined) === cleanEngraving
          );
          if (existingIndex > -1) {
            const nextCart = [...state.cart];
            nextCart[existingIndex].quantity += quantity;
            return { cart: nextCart, isCartOpen: true };
          }
          return {
            cart: [
              ...state.cart,
              {
                product,
                quantity,
                size,
                selectedMetal: metal,
                ...(cleanEngraving ? { engraving: cleanEngraving } : {}),
              },
            ],
            isCartOpen: true,
          };
        });
      },

      removeFromCart: (productId, size) => {
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.product.id === productId && item.size === size)
          ),
        }));
      },

      updateQuantity: (productId, quantity, size) => {
        if (quantity <= 0) {
          get().removeFromCart(productId, size);
          return;
        }
        set((state) => ({
          cart: state.cart.map((item) =>
            item.product.id === productId && item.size === size
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      clearCart: () => set({ cart: [] }),

      getCartCount: () => {
        return get().cart.reduce((total, item) => total + item.quantity, 0);
      },

      getCartTotal: () => {
        return get().cart.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0
        );
      },

      toggleWishlist: (slug) => {
        set((state) => {
          const exists = state.wishlist.includes(slug);
          return {
            wishlist: exists
              ? state.wishlist.filter((s) => s !== slug)
              : [...state.wishlist, slug],
          };
        });
      },

      isInWishlist: (slug) => {
        return get().wishlist.includes(slug);
      },

      addRecentlyViewed: (slug) => {
        set((state) => {
          const filtered = state.recentlyViewed.filter((s) => s !== slug);
          return {
            recentlyViewed: [slug, ...filtered].slice(0, 10),
          };
        });
      },

      toggleCompare: (slug) => {
        const current = get().compareSlugs;
        if (current.includes(slug)) {
          set({ compareSlugs: current.filter((s) => s !== slug) });
          return { added: false };
        }
        if (current.length >= 3) {
          return { added: false, limitReached: true };
        }
        set({ compareSlugs: [...current, slug] });
        return { added: true };
      },

      removeCompare: (slug) => {
        set((state) => ({
          compareSlugs: state.compareSlugs.filter((s) => s !== slug),
        }));
      },

      clearCompare: () => set({ compareSlugs: [] }),

      isInCompare: (slug) => get().compareSlugs.includes(slug),

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),

      openSizeGuide: () => set({ isSizeGuideOpen: true }),
      closeSizeGuide: () => set({ isSizeGuideOpen: false }),

      openStoreLocator: () => set({ isStoreLocatorOpen: true }),
      closeStoreLocator: () => set({ isStoreLocatorOpen: false }),

      setGiftOptions: (next) =>
        set((state) => ({
          giftOptions: { ...state.giftOptions, ...next },
        })),
      clearGiftOptions: () => set({ giftOptions: DEFAULT_GIFT_OPTIONS }),
    }),
    {
      name: "aryora_store_v3",
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
        compareSlugs: state.compareSlugs,
        giftOptions: state.giftOptions,
      }),
    }
  )
);
