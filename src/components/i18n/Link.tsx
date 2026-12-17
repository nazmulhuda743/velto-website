"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localizeHref } from "@/lib/i18n/config";
import { useLocale } from "./LocaleProvider";

/**
 * next/link that keeps the reader in their language: on a Bangla page "/pricing"
 * becomes "/bn/pricing". Drop-in replacement for public-site links.
 */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  // An in-page jump ("#book-pickup") is a plain anchor: next/link skips the scroll when the URL
  // already ends in that hash, so a second Book button on the page would do nothing.
  if (typeof href === "string" && href.startsWith("#")) {
    const { prefetch, replace, scroll, shallow, passHref, legacyBehavior, locale: _locale, onNavigate, ...anchor } = props;
    void [prefetch, replace, scroll, shallow, passHref, legacyBehavior, _locale, onNavigate];
    return <a href={href} {...anchor} />;
  }
  return <NextLink href={typeof href === "string" ? localizeHref(href, locale) : href} {...props} />;
}
