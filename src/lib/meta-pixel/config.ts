import { validMetaPixelIds } from "./events";

/** The configured Meta Pixel (dataset) IDs, comma-separated in the env. Empty when missing or invalid. Public by design. */
export function configuredMetaPixelIds() {
  return validMetaPixelIds(process.env.NEXT_PUBLIC_META_PIXEL_ID);
}

/** The first configured Pixel ID, or null when none is configured. */
export function configuredMetaPixelId() {
  return configuredMetaPixelIds()[0] ?? null;
}
