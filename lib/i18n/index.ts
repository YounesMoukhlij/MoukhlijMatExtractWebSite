import en, { type Dict } from "./en";
import fr from "./fr";
import ar from "./ar";
import es from "./es";
import it from "./it";
import de from "./de";
import pt from "./pt";
import ru from "./ru";
import zh from "./zh";
import ja from "./ja";
import type { Locale } from "./config";

const dictionaries: Record<Locale, Dict> = { en, fr, ar, es, it, de, pt, ru, zh, ja };

export function getDict(lang: Locale): Dict {
  return dictionaries[lang];
}

export { en };
