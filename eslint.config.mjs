import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", ".foundation-test-build/**", ".command-center-test-build/**", ".i18n-review-build/**", ".claude/**", ".superpowers/**", ".open-next/**", ".wrangler/**", "cloudflare-env.d.ts"] },
];

export default config;
