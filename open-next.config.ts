import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No R2 incremental cache yet (Workers Free plan): pages that revalidate are rendered again
// instead of read from a shared cache. Add the R2 override here once a bucket exists.
export default defineCloudflareConfig({});
