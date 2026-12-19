"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ShieldAlert, X } from "lucide-react";

function isEditableOrAllowed(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (target.closest("[data-allow-copy='true']")) return true;
  return false;
}

export default function AntiScrapeFirewall() {
  const pathname = usePathname();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Do not restrict admin workspace or invoice printing pages
  const isProtectedAdminOrAccount =
    pathname?.startsWith("/admin") || pathname?.startsWith("/account");

  useEffect(() => {
    if (isProtectedAdminOrAccount) {
      document.body.classList.remove("ayor-protected-storefront");
      return;
    }

    document.body.classList.add("ayor-protected-storefront");

    const showSecurityToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3200);
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableOrAllowed(e.target)) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "IMG" ||
        target?.tagName === "PICTURE" ||
        target?.tagName === "VIDEO" ||
        target?.closest("img") ||
        target?.closest("[data-protected]") ||
        target?.closest(".group") ||
        target?.closest("main")
      ) {
        e.preventDefault();
        showSecurityToast(
          "Protected Design: Copying, saving, and right-click extraction are restricted by AYOR Security Shield."
        );
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === "IMG" || target?.closest("img")) {
        e.preventDefault();
      }
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableOrAllowed(e.target)) return;
      const selection = window.getSelection()?.toString() || "";
      if (selection.trim().length > 0) {
        e.preventDefault();
        showSecurityToast("Content copying is disabled on AYOR Fine Jewellery.");
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const keyLower = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === "F12") {
        e.preventDefault();
        showSecurityToast("Developer inspection tools are restricted on AYOR Fine Jewellery.");
        return;
      }

      if (mod && e.shiftKey && (keyLower === "i" || keyLower === "j" || keyLower === "c")) {
        e.preventDefault();
        showSecurityToast("Source inspection is protected by AYOR Security Shield.");
        return;
      }

      if (mod && keyLower === "u") {
        e.preventDefault();
        showSecurityToast("View source is protected by AYOR Security Shield.");
        return;
      }

      if (mod && keyLower === "s") {
        e.preventDefault();
        showSecurityToast("Page offline saving is disabled.");
        return;
      }

      if (mod && keyLower === "p") {
        e.preventDefault();
        showSecurityToast("Printing or PDF capture of catalogue details is disabled.");
        return;
      }

      if (mod && keyLower === "c" && !isEditableOrAllowed(e.target)) {
        const selection = window.getSelection()?.toString() || "";
        if (selection.trim().length > 0) {
          e.preventDefault();
          showSecurityToast("Content copying is disabled on AYOR Fine Jewellery.");
        }
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("dragstart", handleDragStart);
    window.addEventListener("copy", handleCopyOrCut);
    window.addEventListener("cut", handleCopyOrCut);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("ayor-protected-storefront");
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("copy", handleCopyOrCut);
      window.removeEventListener("cut", handleCopyOrCut);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProtectedAdminOrAccount]);

  if (!toastMessage) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] max-w-md w-[90%] bg-[#1A1A1A] text-white border border-[#DDD8D0]/30 shadow-2xl rounded-xl p-3.5 flex items-center justify-between gap-3 animate-fadeIn"
    >
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#0E382B] text-[#EAF3DE] flex items-center justify-center flex-shrink-0">
          <ShieldAlert size={16} />
        </div>
        <p className="text-xs text-white/95 font-medium leading-snug">{toastMessage}</p>
      </div>

      <button
        type="button"
        onClick={() => setToastMessage(null)}
        aria-label="Close security alert"
        className="text-white/60 hover:text-white p-1"
      >
        <X size={15} />
      </button>
    </aside>
  );
}
