// The people behind MME. Every fact here comes from a public record, named in `sources`:
// ORCID (positions, education), OpenAlex (affiliations, publications, citation counts, retrieved 2026-11-17),
// and the MoukhlijMatExtract repository. Nothing is written from memory or guessed.
//
// Photos: put a square photo at public/team/<id>.jpg (for example public/team/hasnaoui.jpg) and it replaces the
// monogram. Use a photo the person has given for this purpose.

export type Publication = { title: string; venue: string; year: number; doi: string; note?: string };

export type Person = {
  id: string;
  orgs: ("usms" | "fpk" | "ls2me" | "um6p" | "limset")[];
  name: string;
  honorific?: string;
  role: string;
  position: string;
  affiliations: string[];
  summary: string;
  paragraphs: string[];
  career?: { years: string; what: string }[];
  interests: string[];
  publications?: Publication[];
  metrics?: { works: number; citations: number; hIndex: number; asOf: string };
  links: { label: string; href: string }[];
  sources: string[];
};

export const team: Person[] = [
  {
    id: "moukhlij",
    orgs: ["ls2me", "fpk", "usms"],
    name: "Younes Moukhlij",
    role: "Creator & author of MME",
    position: "PhD student · solid-state electrolytes",
    affiliations: [
      "LS2ME — Laboratory of Materials Science, Mathematics and Environment",
      "Multidisciplinary Faculty of Khouribga (FPK), Sultan Moulay Slimane University (USMS)",
      "1337 Coding School — software engineering",
    ],
    summary:
      "The creator and author of MoukhlijMatExtract — a PhD student working on solid-state electrolytes, and a software-engineering student. MME brings the two together: software engineering put to work for materials research.",
    paragraphs: [
      "Younes designed and wrote MoukhlijMatExtract. Thousands of papers report how fast ions move through solid electrolytes, cathodes and anodes — each in its own words, units and table layout — so comparing materials across the literature by hand takes weeks.",
      "MME reads those papers, extracts every activation energy, conductivity and diffusion coefficient with the sentence it came from, ranks the materials and classifies them by structure — and measures its own accuracy against values checked by hand.",
    ],
    interests: ["Solid-state electrolytes", "Ion transport", "Literature mining", "Research software", "Reproducibility"],
    links: [
      { label: "ORCID", href: "https://orcid.org/0009-0005-7348-7942" },
      { label: "E-mail", href: "mailto:younes.moukhlij@usms.ac.ma" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/younesmoukhlij/" },
      { label: "GitHub", href: "https://github.com/YounesMoukhlij" },
      { label: "Source code", href: "https://github.com/YounesMoukhlij/MoukhlijMatExtract" },
    ],
    sources: ["MoukhlijMatExtract repository (README, CITATION.cff)"],
  },
  {
    id: "hasnaoui",
    orgs: ["ls2me", "fpk", "usms"],
    name: "Abdellatif Hasnaoui",
    honorific: "Prof.",
    role: "Thesis supervisor",
    position: "Professor of physics",
    affiliations: [
      "Multidisciplinary Faculty of Khouribga, Sultan Moulay Slimane University",
      "LS2ME — Laboratory of Materials Science, Mathematics and Environment",
    ],
    summary:
      "A physicist who studies materials atom by atom, with molecular-dynamics simulations: nanocrystalline metals, grain boundaries, and metallic and oxide glasses.",
    paragraphs: [
      "Abdellatif Hasnaoui received his PhD in physics from Université Hassan II Casablanca in 2001. He then worked as a postdoctoral researcher at the Paul Scherrer Institute in Switzerland, as an associate researcher at the University of Burgundy, and as a research fellow at the University of Limerick, before joining the Multidisciplinary Faculty of Khouribga as a professor in 2007.",
      "His simulations of how nanocrystalline metals deform — how dislocations leave grain boundaries, and how shear planes form on fracture surfaces — are widely cited, including a 2003 paper in Science. His group at the LS2ME laboratory works on the structure and properties of metallic glasses, oxide glasses and alloys.",
    ],
    career: [
      { years: "2007 – today", what: "Professor, Multidisciplinary Faculty of Khouribga (Université Hassan 1er de Settat until 2018, then Sultan Moulay Slimane University)" },
      { years: "2006 – 2007", what: "Research fellow, MSSI, University of Limerick" },
      { years: "2004 – 2005", what: "Associate researcher, University of Burgundy" },
      { years: "2001 – 2003", what: "Postdoctoral researcher, Paul Scherrer Institute" },
      { years: "1995 – 2001", what: "PhD in physics, Université Hassan II Casablanca" },
    ],
    interests: ["Molecular dynamics", "Nanocrystalline metals", "Grain boundaries", "Metallic glasses", "Oxide glasses"],
    publications: [
      {
        title: "Dimples on Nanocrystalline Fracture Surfaces As Evidence for Shear Plane Formation",
        venue: "Science",
        year: 2003,
        doi: "10.1126/science.1084284",
      },
      {
        title: "Atomic mechanism for dislocation emission from nanosized grain boundaries",
        venue: "Physical Review B",
        year: 2002,
        doi: "10.1103/physrevb.66.024101",
      },
      {
        title: "Icosahedral short-range order suppresses thermal expansion in metallic glasses",
        venue: "Physical Review Materials",
        year: 2026,
        doi: "10.1103/n8dc-m67z",
        note: "with H. Haouas",
      },
    ],
    metrics: { works: 171, citations: 4105, hIndex: 32, asOf: "OpenAlex, November 2026" },
    links: [
      { label: "ORCID", href: "https://orcid.org/0000-0002-7050-1535" },
      { label: "Publications (OpenAlex)", href: "https://openalex.org/A5010834652" },
    ],
    sources: ["ORCID 0000-0002-7050-1535 (employment, education)", "OpenAlex A5010834652 (publications, affiliations)"],
  },
  {
    id: "haouas",
    orgs: ["limset", "um6p"],
    name: "Hayat Haouas",
    role: "Thesis co-supervisor",
    position: "Researcher · materials for energy",
    affiliations: [
      "LIMSET — Laboratory of Inorganic Materials for Sustainable Energy Technologies, College of Chemical Sciences and Engineering, Mohammed VI Polytechnic University (UM6P)",
      "Formerly LS2ME, Multidisciplinary Faculty of Khouribga, Sultan Moulay Slimane University",
    ],
    summary:
      "A materials scientist who combines atomistic and first-principles simulation with experiment — from metallic glasses and nanoparticles to battery electrodes and thermochemical energy storage.",
    paragraphs: [
      "Hayat Haouas began with molecular-dynamics studies of metallic glasses, metal nanoparticles and nanograined alloys at Sultan Moulay Slimane University, with Prof. Hasnaoui.",
      "Her work has since turned to energy materials: two-dimensional anode materials for lithium-ion batteries, cathodes for high-voltage cells (doped LiNi0.5Mn1.5O4 and nickel-rich layered oxides) and oxides for high-temperature thermochemical heat storage — the more recent of them at UM6P’s LIMSET laboratory, combining experiment and first-principles calculation.",
    ],
    interests: ["Battery cathodes", "Anode materials", "First-principles calculations", "Molecular dynamics", "Thermochemical energy storage"],
    publications: [
      {
        title: "Enhanced lithium-ion transport and structural stability in CrZn dual-doped LiNi0.5Mn1.5O4 for high-voltage lithium-ion batteries",
        venue: "Journal of Energy Storage",
        year: 2026,
        doi: "10.1016/j.est.2026.123560",
      },
      {
        title: "Exploring the potential of 2D α-SiC7 monolayer as an anode material for Li-ion batteries: ab initio investigation",
        venue: "Journal of Energy Storage",
        year: 2024,
        doi: "10.1016/j.est.2024.113236",
      },
      {
        title: "Structural and mechanical behaviors of Mg-Al metallic glasses investigated by molecular dynamics simulations",
        venue: "Computational Materials Science",
        year: 2020,
        doi: "10.1016/j.commatsci.2020.109895",
      },
    ],
    metrics: { works: 18, citations: 118, hIndex: 5, asOf: "OpenAlex, November 2026" },
    links: [
      { label: "ORCID", href: "https://orcid.org/0009-0007-2181-1231" },
      { label: "Publications (OpenAlex)", href: "https://openalex.org/A5006550175" },
    ],
    sources: ["ORCID 0009-0007-2181-1231", "OpenAlex A5006550175 (publications, affiliations)"],
  },
];
