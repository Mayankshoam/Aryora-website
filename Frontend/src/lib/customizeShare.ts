import type {
  DiamondShape,
  Halo,
  Metal,
  RingConfig,
  RingStyle,
  SideSetting,
} from "@/components/ring3d/types";

const VALID_STYLES: RingStyle[] = [
  "classic",
  "cathedral",
  "twist",
  "split",
  "twoRowSplit",
  "pinch",
];
const VALID_SIDES: SideSetting[] = ["plain", "pave", "prong", "channel"];
const VALID_SHAPES: DiamondShape[] = [
  "round",
  "princess",
  "oval",
  "emerald",
  "cushion",
  "pear",
  "radiant",
  "asscher",
  "marquise",
];
const VALID_HALOS: Halo[] = ["none", "hidden", "single"];
const VALID_METALS: Metal[] = ["yellow", "white", "rose", "silver"];
const CARAT_STEPS = [0.5, 0.75, 1.0, 1.5, 2.0, 3.0];

export function encodeCustomizeParams(
  config: RingConfig,
  engraving?: string
): string {
  const sp = new URLSearchParams();
  sp.set("style", config.style);
  sp.set("side", config.side);
  sp.set("shape", config.shape);
  sp.set("halo", config.halo);
  sp.set("metal", config.metal);
  sp.set("karat", String(config.karat));
  sp.set("carat", String(config.carat));
  sp.set("size", String(config.indianSize));
  const cleanEngraving = engraving?.trim().slice(0, 18);
  if (cleanEngraving) {
    sp.set("engraving", cleanEngraving);
  }
  return sp.toString();
}

export function decodeCustomizeParams(
  rawSearch: string | URLSearchParams
): { config: Partial<RingConfig>; engraving?: string } {
  const sp =
    typeof rawSearch === "string"
      ? new URLSearchParams(rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch)
      : rawSearch;

  const partial: Partial<RingConfig> = {};

  const style = sp.get("style") as RingStyle | null;
  if (style && VALID_STYLES.includes(style)) partial.style = style;

  const side = sp.get("side") as SideSetting | null;
  if (side && VALID_SIDES.includes(side)) partial.side = side;

  const shape = sp.get("shape")?.toLowerCase() as DiamondShape | undefined;
  if (shape && VALID_SHAPES.includes(shape)) partial.shape = shape;

  const halo = sp.get("halo") as Halo | null;
  if (halo && VALID_HALOS.includes(halo)) partial.halo = halo;

  const metalParam = (sp.get("metal") || "").toLowerCase();
  if (VALID_METALS.includes(metalParam as Metal)) {
    partial.metal = metalParam as Metal;
  } else if (metalParam.includes("silver")) {
    partial.metal = "silver";
  } else if (metalParam.includes("rose")) {
    partial.metal = "rose";
  } else if (metalParam.includes("white")) {
    partial.metal = "white";
  } else if (metalParam.includes("yellow") || metalParam.includes("gold")) {
    partial.metal = "yellow";
  }

  const karatParam = sp.get("karat") || "";
  if (karatParam.includes("14")) partial.karat = 14;
  else if (karatParam.includes("18")) partial.karat = 18;

  const rawCarat = parseFloat(sp.get("carat") || "");
  if (!Number.isNaN(rawCarat) && rawCarat > 0) {
    const clamped = Math.min(3.0, Math.max(0.5, rawCarat));
    partial.carat = CARAT_STEPS.reduce((prev, curr) =>
      Math.abs(curr - clamped) < Math.abs(prev - clamped) ? curr : prev
    );
  }

  const rawSize = parseInt(sp.get("size") || "", 10);
  if (!Number.isNaN(rawSize) && rawSize >= 6 && rawSize <= 24) {
    partial.indianSize = rawSize;
  }

  const rawEngraving = sp.get("engraving");
  const engraving = rawEngraving ? rawEngraving.trim().slice(0, 18) : undefined;

  return { config: partial, engraving };
}
