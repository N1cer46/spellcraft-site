/**
 * Local symbol assets. The reference PNGs live in client/public/symbols,
 * split by kind into sigils/ and signs/. Filenames are slugified
 * from the symbol's assetKey (see "части заклинаний" source archive).
 */

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export type SymbolAssetKind = "sigil" | "mark";

export const symbolAssetPath = (assetKey: string, kind: SymbolAssetKind) => {
  const folder = kind === "sigil" ? "sigils" : "signs";
  // BASE_URL ends with "/" — correct both in dev ("/") and on GitHub Pages ("/<repo>/").
  return `${import.meta.env.BASE_URL}symbols/${folder}/${slugify(assetKey)}.png`;
};
