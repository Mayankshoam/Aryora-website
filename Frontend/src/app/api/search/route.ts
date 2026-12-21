import { NextRequest, NextResponse } from "next/server";
import { getAllProducts } from "@/lib/data";
import { buildInstantSuggestions, runSmartSearch } from "@/lib/smartSearch";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const mode = searchParams.get("mode") || "full";

  const products = getAllProducts();

  if (mode === "suggest") {
    const suggestions = buildInstantSuggestions(products, q);
    return NextResponse.json({
      success: true,
      query: q,
      suggestions,
    });
  }

  const output = runSmartSearch(products, q);
  return NextResponse.json({
    success: true,
    query: output.rawQuery,
    matchKind: output.matchKind,
    budgetIntent: output.budgetIntent,
    matchedSynonyms: output.matchedSynonyms,
    accessibleCeiling: output.accessibleCeiling,
    shouldNoIndex: output.shouldNoIndex,
    totalMatches: output.results.length,
    results: output.results.slice(0, 48),
    fallbackPicks: output.fallbackPicks,
  });
}
