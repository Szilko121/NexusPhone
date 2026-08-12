/**
 * TÖBBNYELVŰSÉG — a nyelvek külön fájlban, könnyen bővíthető.
 * Új nyelv: hozz létre egy szótárat és regisztráld a DICTIONARIES objektumban.
 */
import { hu } from "./hu";
import { en } from "./en";

export type TranslationKey = keyof typeof hu;
export type Dictionary = Record<TranslationKey, string>;
export type Locale = "hu" | "en";

export const DICTIONARIES: Record<Locale, Dictionary> = { hu, en };

export const LOCALE_LABELS: Record<Locale, string> = {
  hu: "Magyar",
  en: "English",
};