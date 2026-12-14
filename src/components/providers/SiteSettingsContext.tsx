"use client";

import React, { createContext, useContext } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettingsData,
} from "@/lib/siteConfig";

const SiteSettingsContext = createContext<SiteSettingsData>(
  DEFAULT_SITE_SETTINGS
);

export const SiteSettingsProvider: React.FC<{
  settings: SiteSettingsData;
  children: React.ReactNode;
}> = ({ settings, children }) => {
  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export function useSiteSettings(): SiteSettingsData {
  return useContext(SiteSettingsContext);
}
