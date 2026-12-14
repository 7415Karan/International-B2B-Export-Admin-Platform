import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_HEADER_NAME,
  isSupportedLocale,
  type AppLocale,
} from "./config";

export default getRequestConfig(async () => {
  let resolvedLocale: AppLocale = DEFAULT_LOCALE;

  try {
    const headerStore = headers();
    const headerLocale = headerStore.get(LOCALE_HEADER_NAME);
    if (isSupportedLocale(headerLocale)) {
      resolvedLocale = headerLocale;
    } else {
      const cookieStore = cookies();
      const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
      if (isSupportedLocale(cookieLocale)) {
        resolvedLocale = cookieLocale;
      }
    }
  } catch {
    // Fallback cleanly during static pre-rendering when request headers aren't present
    resolvedLocale = DEFAULT_LOCALE;
  }

  const defaultMessages = (await import("../../messages/en.json")).default;
  let localeMessages: Record<string, any> = defaultMessages;

  if (resolvedLocale !== "en") {
    try {
      const targetMessages = (
        await import(`../../messages/${resolvedLocale}.json`)
      ).default;
      localeMessages = deepMergeMessages(defaultMessages, targetMessages);
    } catch {
      localeMessages = defaultMessages;
    }
  }

  return {
    locale: resolvedLocale,
    messages: localeMessages,
  };
});

function deepMergeMessages(
  base: Record<string, any>,
  override: Record<string, any>
): Record<string, any> {
  const result: Record<string, any> = { ...base };
  for (const key of Object.keys(override || {})) {
    const baseVal = base?.[key];
    const overVal = override[key];
    if (
      overVal &&
      typeof overVal === "object" &&
      !Array.isArray(overVal) &&
      baseVal &&
      typeof baseVal === "object" &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMergeMessages(baseVal, overVal);
    } else if (overVal !== undefined) {
      result[key] = overVal;
    }
  }
  return result;
}
