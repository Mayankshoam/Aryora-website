"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, GitCompareArrows, Sparkles, ArrowRight } from "lucide-react";
import { Product, formatPriceINR } from "@/lib/data";
import { useAryoraStore } from "@/lib/store";
import {
  buildCustomizeUrl,
  getEffectivePrice,
  getProductAvailability,
  isCustomizableRing,
} from "@/lib/shopFilter";

export default function CompareBar({ allProducts }: { allProducts: Product[] }) {
  const { compareSlugs, removeCompare, clearCompare } = useAryoraStore();
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  if (!mounted || compareSlugs.length === 0) return null;

  const selectedProducts = compareSlugs
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  if (selectedProducts.length === 0) return null;

  return (
    <>
      {/* Sticky Compare Dock (positioned left/center so it never collides with bottom-right WhatsApp button) */}
      <aside
        aria-label="Product Comparison Tray"
        className="fixed bottom-4 left-3 right-20 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-auto sm:max-w-2xl z-30 bg-[#1A1A1A] text-white border border-[#C09981]/50 rounded-2xl shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 animate-fadeIn"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GitCompareArrows size={16} className="text-[#C09981] flex-shrink-0 hidden sm:block" />
          <div className="flex items-center gap-2 overflow-x-auto">
            {selectedProducts.map((item) => (
              <div
                key={item.slug}
                className="relative flex items-center gap-1.5 bg-white/10 rounded-lg pr-1.5 pl-1 py-1 flex-shrink-0"
              >
                <div className="relative w-7 h-7 rounded overflow-hidden bg-white">
                  <Image
                    src={item.images?.[0] || "/products/ring-01-a.jpg"}
                    alt={item.name}
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <span className="text-[10px] max-w-[76px] truncate hidden md:inline">
                  {item.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeCompare(item.slug)}
                  aria-label={`Remove ${item.name} from compare`}
                  className="text-white/70 hover:text-white p-0.5"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="text-[10px] text-white/75 hover:text-white underline px-1"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={selectedProducts.length < 2}
            className="px-3 py-1.5 rounded-lg bg-[#C09981] hover:bg-[#A97B63] disabled:opacity-50 text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer"
          >
            Compare ({selectedProducts.length}/3)
          </button>
        </div>
      </aside>

      {/* Side-by-Side Comparison Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare selected jewellery"
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl bg-ivory-pure border border-[#DDD8D0] rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEBE4]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
                  Side-by-Side Specification View
                </p>
                <h2 className="font-serif text-2xl text-[#111111]">
                  Compare Creations ({selectedProducts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close comparison"
                className="p-2 text-[#555555] hover:text-[#111111]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-auto p-4 sm:p-6">
              <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DDD8D0]">
                    <th className="py-3 pr-4 text-[11px] uppercase tracking-wider text-[#666666] w-36">
                      Piece
                    </th>
                    {selectedProducts.map((p) => (
                      <th key={p.slug} className="py-3 px-3 align-top">
                        <div className="space-y-2">
                          <div className="relative aspect-square w-28 rounded-xl overflow-hidden bg-[#FAF7F2] border border-[#EAE5DE]">
                            <Image
                              src={p.images?.[0] || "/products/ring-01-a.jpg"}
                              alt={p.name}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </div>
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={() => setModalOpen(false)}
                            className="font-serif text-sm font-medium text-[#111111] hover:text-[#8E5B42] block"
                          >
                            {p.name}
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEBE4]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Starting Price</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 font-serif text-sm font-semibold text-[#111111]">
                        From {formatPriceINR(getEffectivePrice(p))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Metal &amp; Purity</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#111111]">
                        {p.metal} ({p.purity})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Stone</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#111111]">
                        {p.stone !== "None" ? p.stone : "Metalwork"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Carat &amp; Shape</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#111111]">
                        {p.carat > 0 ? `${p.carat} ct · ${p.shape}` : p.shape}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Certification</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#111111]">
                        {p.certificate}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Weight</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#111111]">
                        {p.weightGrams > 0 ? `${p.weightGrams} g` : "Standard"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Delivery</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3 text-[#0E382B] font-medium">
                        {getProductAvailability(p).deliveryEstimate}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#555555]">Action</td>
                    {selectedProducts.map((p) => (
                      <td key={p.slug} className="py-3 px-3">
                        <div className="flex flex-col gap-1.5 max-w-[160px]">
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={() => setModalOpen(false)}
                            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#0E382B] text-white text-[11px] font-semibold"
                          >
                            <span>View</span>
                            <ArrowRight size={11} />
                          </Link>
                          {isCustomizableRing(p) && (
                            <Link
                              href={buildCustomizeUrl(p)}
                              onClick={() => setModalOpen(false)}
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-[#8E5B42] text-[#8E5B42] text-[11px] font-semibold"
                            >
                              <Sparkles size={11} />
                              <span>Customize</span>
                            </Link>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
