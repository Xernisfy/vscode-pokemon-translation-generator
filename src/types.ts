import type { POKEMON_DATA } from "vscode-pokemon/pokemon-data.ts";

export type LocaleFolders = Partial<Record<Locale, GenFiles>>;
export type Gen = number;
export type GenFiles = Partial<Record<number, Translations>>;
export type Pokemon = keyof typeof POKEMON_DATA;
export type Translations = Partial<Record<Pokemon, string>>;
export const locales = [
  "de-DE",
  "en-US",
  "fr-FR",
  "ja-JP",
  "ko-KR",
  "zh-CN",
] as const;
export type Locale = (typeof locales)[number];
export type Form =
  | "female"
  | "male"
  // Pichu
  | "spiky_eared"
  // Unown
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l"
  | "m"
  | "n"
  | "o"
  | "p"
  | "q"
  | "r"
  | "s"
  | "t"
  | "u"
  | "v"
  | "w"
  | "x"
  | "y"
  | "z"
  | "exclamation"
  | "question"
  // Deoxys
  | "attack"
  | "defense"
  | "speed"
  // Burmy + Wormadam
  | "plant"
  | "sandy"
  | "trash"
  // Shellos + Gastrodon
  | "east"
  | "west"
  // Rotom
  | "heat"
  | "wash"
  | "frost"
  | "fan"
  | "mow"
  // Giratina
  | "origin"
  // Shaymin
  | "sky"
  // Arceus (plates)
  | "bug"
  | "dark"
  | "dragon"
  | "electric"
  | "fighting"
  | "fire"
  | "flying"
  | "ghost"
  | "grass"
  | "ground"
  | "ice"
  | "poison"
  | "psychic"
  | "rock"
  | "steel"
  | "water";
export type FormNames = Record<Form, string>;
