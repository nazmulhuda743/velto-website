import { buildLlmsText, llmsResponse } from "@/lib/seo/llms";

/**
 * /llms.txt (llmstxt.org): a plain-text summary of Velto for AI assistants, built from the content the
 * pages show (src/lib/seo/llms.ts). The full version with current prices is /llms-full.txt. Rebuilt
 * hourly so a changed phone number or opening hours follow.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  return llmsResponse(await buildLlmsText({ full: false }));
}
