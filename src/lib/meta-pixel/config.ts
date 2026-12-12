import { metaPixelIdsFrom } from "./events";

/**
 * The Meta Pixel (dataset) IDs the site sends to: any comma-separated IDs in the env plus Velto's
 * own Pixel (VELTO_META_PIXEL_ID). NEXT_PUBLIC_META_PIXEL_ID=off turns the Pixel off. Public by design.
 */
export function configuredMetaPixelIds() {
  return metaPixelIdsFrom(process.env.NEXT_PUBLIC_META_PIXEL_ID);
}

/** The first configured Pixel ID, or null when none is configured. */
export function configuredMetaPixelId() {
  return configuredMetaPixelIds()[0] ?? null;
}
