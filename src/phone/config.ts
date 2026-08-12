/**
 * KÖZPONTI TELEFON KONFIGURÁCIÓ
 * Ez a UI oldali párja a `fivem/nexus-phone/config.lua` fájlnak.
 * FiveM alatt a Lua config felülírja ezeket (NUI `setConfig` üzenet).
 */
import type { Locale } from "./i18n/dictionaries";

export type PhoneConfig = {
  /** alap nyelv: 'hu' | 'en' */
  locale: Locale;
  /** engedélyezett nyelvek a beállításokban */
  availableLocales: Locale[];
  /** alapértelmezett keret */
  defaultFrame: string;
  allowFrameChange: boolean;
  /** zárolt képernyő induláskor */
  lockOnOpen: boolean;
  /** PIN kód a feloldáshoz (4 számjegy) */
  pin: string;
  /** sötét mód alapból */
  darkMode: boolean;
  /** engedélyezett app id-k (üres = mind) */
  enabledApps: string[];
};

export const PHONE_CONFIG: PhoneConfig = {
  locale: "hu",
  availableLocales: ["hu", "en"],
  defaultFrame: "samsung-s25",
  allowFrameChange: true,
  lockOnOpen: true,
  pin: "1234",
  darkMode: false,
  enabledApps: [],
};