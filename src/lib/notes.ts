// Notes: short pieces written from real projects. Each lives in src/notes/*.md.
// A note marked `draft: true` never reaches the built site (no page, no sitemap entry, no nav link),
// so nothing unreviewed can ship by accident. SHOW_DRAFTS=1 builds them for review.
import type { MarkdownInstance } from "astro";

interface Frontmatter {
  title: string;
  description: string;
  date: string | Date;
  draft?: boolean;
  related?: string;
}

const modules = import.meta.glob<MarkdownInstance<Frontmatter>>("../notes/*.md", { eager: true });
const showDrafts = process.env.SHOW_DRAFTS === "1";

export interface Note {
  slug: string;
  title: string;
  description: string;
  date: Date;
  draft: boolean;
  related?: string;
  minutes: number;
  Content: MarkdownInstance<Frontmatter>["Content"];
}

export const notes: Note[] = Object.entries(modules)
  .map(([path, m]) => {
    const fm = m.frontmatter;
    const words = m.rawContent().split(/\s+/).filter(Boolean).length;
    return {
      slug: path.split("/").pop()!.replace(/\.md$/, ""),
      title: fm.title,
      description: fm.description,
      date: new Date(fm.date),
      draft: !!fm.draft,
      related: fm.related,
      minutes: Math.max(1, Math.round(words / 200)),
      Content: m.Content,
    };
  })
  .filter((n) => showDrafts || !n.draft)
  .sort((a, b) => b.date.getTime() - a.date.getTime());

export const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
