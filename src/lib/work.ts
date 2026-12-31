import type { ImageMetadata } from "astro";
import projects from "../data/projects.json";
import site from "../data/site.json";

// Screens of the live products, taken from the live sites. Keyed by project slug.
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/work/*.jpg", { eager: true });

function screen(name: string): { src: ImageMetadata; alt: string } {
  const mod = files[`../assets/work/${name}.jpg`];
  if (!mod) throw new Error(`Missing screen: src/assets/work/${name}.jpg`);
  return { src: mod.default, alt: (site.alt as Record<string, string>)[name] ?? "" };
}

const SCREENS: Record<string, string[]> = {
  ajoko: ["ajoko-1", "ajoko-2"],
  marcplaats: ["marcplaats-1"],
  "house-of-faridah": ["faridah-1", "faridah-2"],
};

export type Project = (typeof projects)[number];

export interface Case {
  project: Project;
  domain: string;
  screens: { src: ImageMetadata; alt: string }[];
}

/** Projects that have a real public domain and screens: these get a case page. */
export const cases: Case[] = projects
  .filter((p) => p.url && p.url.startsWith("https://") && SCREENS[p.slug])
  .map((p) => ({
    project: p,
    domain: new URL(p.url as string).hostname,
    screens: SCREENS[p.slug].map(screen),
  }));

/** Featured projects without a public domain: shown as a line of text, never a link. */
export const unlisted: Project[] = projects.filter((p) => p.featured && !cases.some((c) => c.project.slug === p.slug));
