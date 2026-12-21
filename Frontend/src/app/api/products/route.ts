import { NextRequest, NextResponse } from "next/server";
import { getAllProducts } from "@/lib/data";
import { filterAndSortProducts, normalizeShopParams } from "@/lib/shopFilter";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`api-products:${ip}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });

  if (!rate.success) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please wait a moment and retry." },
      { status: 429 }
    );
  }

  try {
    const raw: Record<string, string> = {};
    req.nextUrl.searchParams.forEach((value, key) => {
      raw[key] = value;
    });
    const params = normalizeShopParams(raw);
    const allProducts = getAllProducts();
    const products = filterAndSortProducts(allProducts, params);

    return NextResponse.json({
      success: true,
      totalCatalog: allProducts.length,
      count: products.length,
      products,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load catalogue." },
      { status: 500 }
    );
  }
}

