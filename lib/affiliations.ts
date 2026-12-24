// The institutions and laboratories behind MME, with their official websites.
// Logos are the institutions' own files, taken from their official websites (public/logos/), trimmed and resized.
// The LS2ME logo was supplied by the lab; the LIMSET logo (limset.svg) is a vector redraw of the lab's colour logo,
// text in Montserrat outlines. An institution without a logo file shows its acronym; put its official logo at
// public/logos/<id>.png (or .svg) and it is used instead.

export type Affiliation = {
  id: "usms" | "fpk" | "ls2me" | "um6p" | "limset";
  short: string;
  name: string;
  kind: "University" | "Faculty" | "Laboratory";
  href?: string;
  logoSource?: string;
};

export const affiliations: Record<Affiliation["id"], Affiliation> = {
  usms: {
    id: "usms",
    short: "USMS",
    name: "Sultan Moulay Slimane University",
    kind: "University",
    href: "https://www.usms.ac.ma",
    logoSource: "usms.ac.ma",
  },
  fpk: {
    id: "fpk",
    short: "FPK",
    name: "Multidisciplinary Faculty of Khouribga",
    kind: "Faculty",
    href: "https://www.usms.ac.ma",
    logoSource: "usms.ac.ma",
  },
  ls2me: {
    id: "ls2me",
    short: "LS2ME",
    name: "Laboratory of Materials Science, Mathematics and Environment",
    kind: "Laboratory",
  },
  um6p: {
    id: "um6p",
    short: "UM6P",
    name: "Mohammed VI Polytechnic University",
    kind: "University",
    href: "https://um6p.ma",
    logoSource: "um6p.ma",
  },
  limset: {
    id: "limset",
    short: "LIMSET",
    name: "Laboratory of Inorganic Materials for Sustainable Energy Technologies",
    kind: "Laboratory",
    href: "https://limset.um6p.ma",
  },
};
