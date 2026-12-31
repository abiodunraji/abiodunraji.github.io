// One list of facts about the site's subject. The AI view, /llms.txt and /profile.json are all
// built from this and from the same data files the Person pages use, so the two readers
// (people and AI assistants) can never be told different things.
import cv from "../data/cv.json";
import site from "../data/site.json";
import { cases, unlisted } from "./work";

const real = (v?: string) => (v && !v.startsWith("TODO") ? v : undefined);

export const base = (site?: URL | string) => (site ?? cv.contact.website).toString().replace(/\/$/, "");

export const contact = {
  email: real(cv.contact.email),
  booking: site.bookingUrl,
  github: real(cv.contact.github),
  linkedin: real(cv.contact.linkedin),
};

/** Lagos has no daylight-saving change, so these gaps are exact for part of the year and within an hour for the rest. */
export const hours = {
  zone: "Africa/Lagos",
  label: "UTC+1 all year",
  lines: site.hours.lines,
};

export const work = cases.map((c) => ({
  slug: c.project.slug,
  name: c.project.name,
  url: c.project.url as string,
  casePath: `/work/${c.project.slug}/`,
  tagline: c.project.tagline,
  role: c.project.role,
  year: c.project.year,
  stack: c.project.stack,
  highlights: c.project.highlights.slice(0, 3),
}));

export const unnamedWork = unlisted.map((p) => ({
  name: p.name,
  tagline: p.tagline,
  role: p.role,
  year: p.year,
  stack: p.stack,
  highlights: p.highlights.slice(0, 3),
}));

// The offer text shown on the Poster (page, schema, llms.txt, profile.json) comes from
// site.json when it has a line for that offer; cv.json, which the CV bot reads, is not touched.
export const offers = (cv.studio?.offers ?? []).map((o) => ({
  ...o,
  desc: (site.services?.offers as Record<string, string> | undefined)?.[o.title] ?? o.desc,
}));
export const receipts = cv.receipts;
export const skills = cv.skills;
export const skillTopics = [...new Set(cv.skills.flatMap((g) => g.items))];

export const identity = {
  brand: cv.brand,
  fullName: cv.fullName,
  knownAs: cv.knownAs,
  role: cv.title,
  place: cv.location,
  summary: site.summary,
  available: site.available,
  heroLine: site.heroLine,
};
