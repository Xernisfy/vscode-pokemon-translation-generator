import type { Form, FormNames, Locale } from "../types.ts";
import de from "./de-DE.ts";
import en from "./en-US.ts";
import fr from "./fr-FR.ts";
import ja from "./ja-JP.ts";
import ko from "./ko-KR.ts";
import zh from "./zh-CN.ts";

const map: Record<Locale, FormNames> = {
  "de-DE": de,
  "en-US": en,
  "fr-FR": fr,
  "ja-JP": ja,
  "ko-KR": ko,
  "zh-CN": zh,
};

/**
 * Change a Pokémon's name according to locale and form
 * The form name can have a $ symbol which will be replaced with the Pokémon's name
 * If no $ is present, the form name is treated as a suffix
 * if no form name is present at all, `null` is returned
 * @param locale e.g. "en-US"
 * @param form e.g. "heat" for Rotom
 * @param name e.g. "Rotom"
 * @returns {string|null} e.g. "Heat Rotom"
 */
export function getFormName(locale: Locale, form: Form, name: string) {
  const formName = map[locale][form];
  if (!formName) return null;
  if (formName.includes("$")) return formName.replace("$", name);
  return name + formName;
}
