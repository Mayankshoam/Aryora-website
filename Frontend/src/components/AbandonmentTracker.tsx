"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAryoraStore } from "@/lib/store";
import { getAllProducts } from "@/lib/data";

/**
 * Lightweight session-deduplicated abandonment dispatcher.
 * Sends non-PII summary beacons to `/api/webhooks/abandonment` when a shopper leaves
 * or hides the tab with unpurchased items in their bag or wishlist.
 */
export default function AbandonmentTracker() {
  const pathname = usePathname();
  const cart = useAryoraStore((s) => s.cart);
  const wishlist = useAryoraStore((s) => s.wishlist);
  const dispatchedRef = useRef<{ cart: boolean; wishlist: boolean }>({
    cart: false,
    wishlist: false,
  });

  useEffect(() => {
    const dispatchAbandonment = () => {
      if (typeof document === "undefined" || document.visibilityState !== "hidden") {
        return;
      }
      if (pathname?.startsWith("/checkout") || pathname?.startsWith("/admin")) {
        return;
      }

      if (cart.length > 0 && !dispatchedRef.current.cart) {
        dispatchedRef.current.cart = true;
        const totalValueINR = cart.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
        const payload = JSON.stringify({
          type: "cart_abandonment",
          itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
          totalValueINR,
          items: cart.slice(0, 5).map((i) => ({
            slug: i.product.slug,
            name: i.product.name,
            price: i.product.price,
          })),
          path: pathname || "/",
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/webhooks/abandonment", new Blob([payload], { type: "application/json" }));
        } else {
          fetch("/api/webhooks/abandonment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
          }).catch(() => null);
        }
      } else if (wishlist.length > 0 && cart.length === 0 && !dispatchedRef.current.wishlist) {
        dispatchedRef.current.wishlist = true;
        const allProducts = getAllProducts();
        const items = wishlist
          .map((slug) => allProducts.find((p) => p.slug === slug))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
        if (items.length === 0) return;

        const payload = JSON.stringify({
          type: "wishlist_abandonment",
          itemCount: items.length,
          totalValueINR: items.reduce((s, p) => s + p.price, 0),
          items: items.slice(0, 5).map((p) => ({
            slug: p.slug,
            name: p.name,
            price: p.price,
          })),
          path: pathname || "/",
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/webhooks/abandonment", new Blob([payload], { type: "application/json" }));
        }
      }
    };

    document.addEventListener("visibilitychange", dispatchAbandonment);
    return () => document.removeEventListener("visibilitychange", dispatchAbandonment);
  }, [cart, wishlist, pathname]);

  return null;
}
