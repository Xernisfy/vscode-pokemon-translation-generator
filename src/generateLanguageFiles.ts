import { DOMParser } from "@b-fuze/deno-dom";
import { ensureDir } from "@std/fs";
import { POKEMON_DATA } from "vscode-pokemon/pokemon-data.ts";
import { getFormName } from "./forms/mod.ts";
import type {
  Form,
  Gen,
  GenFiles,
  Locale,
  LocaleFolders,
  Pokemon,
} from "./types.ts";

// configurable values:

/** output directory for the generated language files.
 * @example
 * const outDir = "~/.vscode/extensions/jakobhoeg.vscode-pokemon-<version>/l10n";
 * // run `Developer: Restart Extension Host` to replace the actual language files of the installed extension
 */
const outDir = "./out/l10n";
/** suppress warnings for unsupported generations */
const supportedGen = 4;
/** if true, only Pokémon that are present in `vscode-pokemon` will be included in the output.
 * this is useful for limiting the output to only the Pokémon that are currently available.
 * if false, all Pokémon from Pokéwiki will be included, even if they are not present in `vscode-pokemon`.
 * this can be useful for debugging purposes.
 */
const onlyOutputSupportedTypes = true;
/** output en-US files as well (useful for debugging) */
const outputEnglish = false;
/** list of generations and their corresponding last Pokédex numbers */
const generations = [151, 251, 386, 493, 649, 721, 809, 905, 1025] as const;
/** cases where the "en-US" + lowercase differs from POKEMON_DATA's key */
const edgeCases: Record<string, Pokemon> = {
  "Nidoran♀": "nidoran_female",
  "Nidoran♂": "nidoran_male",
  "Mime Jr.": "mimeJr",
  "Porygon-Z": "porygonZ",
};

// helper functions
function getGen(id: number): Gen {
  const gen = generations.findIndex((g) => id <= g);
  if (gen !== -1) return gen;
  throw new Error("Unknown Pokédex number: " + id);
}
function warn(message: string) {
  console.warn("  %cWarning", "color:yellow", message);
}

// find "forms" of Pokémon, the ones that differ from the "base" Pokémon like male/female
const splitAtFirstUnderscoreRegex = /(.+?)(?:_(.+?))?$/;
const forms: Record<string, Form[]> = {};
for (const key in POKEMON_DATA) {
  const [, type, form] = key.match(splitAtFirstUnderscoreRegex) || [];
  if (!form) continue;
  if (!forms[type]) forms[type] = [];
  forms[type].push(form as Form);
}

/** output structure: locale > generation > type > translation */
const output: LocaleFolders = {};

console.log("Requesting table from Pokéwiki...");
const cache = await caches.open("v1");
const url = "https://www.pokewiki.de/Pokémon-Liste"; // alternatively use Wikitext instead of HTML: https://www.pokewiki.de/api.php?action=parse&format=json&page=Pokémon-Liste&prop=wikitext&formatversion=2
const cachedResponse = await cache.match(url);
let response: Response;
if (cachedResponse) {
  console.log(" └> Using cached response");
  response = cachedResponse;
} else {
  console.log(" └> No cached response, fetching from network...");
  response = await fetch(url);
  if (response.ok) {
    await cache.put(url, response.clone());
  } else {
    throw new Error(
      `Failed to fetch data: ${response.status} ${response.statusText}`,
    );
  }
}
const html = await response.text();
const document = new DOMParser().parseFromString(html, "text/html");
const rows = document.querySelectorAll("table > tbody > tr");
console.log("Processing table...");
for (const row of rows) {
  const cells = row.querySelectorAll("td");
  if (!cells.length) continue;
  const [id, , de, en, fr, ja, ko, [, zh]] = [...cells].map((c, i) => {
    // first column is Pokédex number (begins at 1)
    if (i === 0) return Number(c.textContent);
    // second column is sprite
    // languages with latin alphabet
    if (i >= 2 && i <= 4) return c.textContent;
    // languages with non-latin writing systems
    if (i >= 5 && i <= 6) {
      return c.querySelector("span > ruby > rb")?.textContent;
    }
    // chinese is listed as "<traditional> / <simplified>"
    if (i === 7) {
      return c.querySelector("span > ruby > rb")?.textContent?.split(" / ");
    }
    // last column is type
    return null;
  }) as [number, null, string, string, string, string, string, string, null];
  if (isNaN(id)) continue;
  // get generation based on Pokédex number (could be done through POKEMON_DATA[key].id as well)
  const gen = getGen(id);
  let pokemon: Pokemon;
  if (en in edgeCases) {
    pokemon = edgeCases[en];
  } else {
    // in most cases it's enough to use the lowercase en-US name and strip non-alphanumeric characters
    pokemon = en.toLowerCase().replace(/[^a-z0-9]/g, "") as Pokemon;
  }
  if (!(pokemon in POKEMON_DATA) && gen < supportedGen) {
    warn(`type "${pokemon}" is not in POKEMON_DATA! Maybe only its forms`);
  }
  for (
    const [locale, name] of [
      // mapping between locale and translation
      ["de-DE", de],
      ["en-US", en],
      ["fr-FR", fr],
      ["ja-JP", ja],
      ["ko-KR", ko],
      ["zh-CN", zh],
    ] as [Locale, string][]
  ) {
    // prepare output structure
    if (!output[locale]) output[locale] = {};
    if (!output[locale][gen]) output[locale][gen] = {};
    // only add translation if it is used in POKEMON_DATA
    if (!onlyOutputSupportedTypes || pokemon in POKEMON_DATA) {
      output[locale][gen][pokemon] = name;
    }
    // add forms, if available
    if (pokemon in forms) {
      for (const form of forms[pokemon]) {
        // build translated form name: "en-US" + "spiky_eared" + "Pichu" becomes "Spiky-eared Pichu"
        const formName = getFormName(locale, form, name);
        if (formName) {
          output[locale][gen][`${pokemon}_${form}` as Pokemon] = formName;
        } else {
          warn(
            `no form for "${pokemon}_${form}" in ${locale}! Check src/forms/${locale}.ts`,
          );
        }
      }
    }
  }
}

console.log("Generating language files...");
for (const [locale, ol] of Object.entries(output) as [Locale, GenFiles][]) {
  // compare en-US with POKEMON_DATA[type].name
  if (locale === "en-US") {
    for (const olg of Object.values(ol)) {
      if (!olg) continue;
      for (const [type, olgk] of Object.entries(olg) as [Pokemon, string][]) {
        if (type in POKEMON_DATA && POKEMON_DATA[type].name !== olgk) {
          warn(
            `en-US name for "${type}" is different in POKEMON_DATA! Expected "${olgk}" but found "${
              POKEMON_DATA[type].name
            }"`,
          );
        }
      }
    }
  }
  // write language files
  if (!outputEnglish && locale === "en-US") continue;
  const path = `${outDir}/pokemon/${locale}`;
  await ensureDir(path);
  for (const [gen, olg] of Object.entries(ol)) {
    if (!olg || !Object.keys(olg).length) continue;
    await Deno.writeTextFile(
      `${path}/gen${Number(gen) + 1}.json`,
      JSON.stringify(olg, null, 2) + "\n",
    );
  }
}
console.log("Done!");
