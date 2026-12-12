import { buildLlmsText, llmsResponse } from "@/lib/seo/llms";

/**
 * /llms-full.txt: /llms.txt plus the price tables the service pages show, read live from the Velto Ops
 * price list (with the time they were read). Rebuilt hourly, like the service pages' prices.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  return llmsResponse(await buildLlmsText({ full: true }));
}
