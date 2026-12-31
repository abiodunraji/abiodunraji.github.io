// A plain-text summary of this site for AI assistants. It is built from the same facts as the
// pages and the /ai view, so it can never say something the visible site does not.
// (llms.txt is a proposal, not a formal standard; a few sites serve one and nobody can promise it is read.)
import type { APIRoute } from "astro";
import { identity, contact, hours, work, unnamedWork, offers, receipts, base } from "../lib/facts";
import site from "../data/site.json";
import { notes } from "../lib/notes";

export const GET: APIRoute = ({ site: siteUrl }) => {
  const root = base(siteUrl);
  const lines: string[] = [
    `# ${identity.brand}`,
    "",
    `> ${identity.role}. ${identity.place} (${hours.label}). In tech since 2010. ${identity.heroLine}`,
    "",
    identity.summary,
    "",
    "## Availability",
    identity.available,
    "",
    "## Ways to work together",
    ...offers.map((o) => `- ${o.title} (${o.timeline}): ${o.desc}`),
    "",
    "## Selected work",
    ...work.map((w) => `- [${w.name}](${w.url}): ${w.tagline} Case study: ${root}${w.casePath}`),
    ...unnamedWork.map((w) => `- ${w.name}: ${w.tagline} The client is not named publicly.`),
    "",
    ...(notes.length
      ? ["## Notes", ...notes.map((n) => `- [${n.title}](${root}/notes/${n.slug}/): ${n.description}`), ""]
      : []),
    "## Figures that can be checked",
    ...receipts.map((r) => `- ${r.value}${r.unit ? " " + r.unit : ""}: ${r.label}`),
    `${site.receiptsTitle} ${site.receiptsAsk}`,
    "",
    "## Hours",
    site.hours.headline,
    ...hours.lines.map((l) => `- ${l}`),
    "",
    "## Contact",
    ...(contact.email ? [`- Email: ${contact.email}`] : []),
    `- Book a 30-minute call: ${contact.booking}`,
    ...(contact.github ? [`- GitHub: ${contact.github}`] : []),
    ...(contact.linkedin ? [`- LinkedIn: ${contact.linkedin}`] : []),
    `- ${site.ai.firstMessage}`,
    "",
    "## Pages",
    `- [Home](${root}/)`,
    `- [Work](${root}/work/)`,
    `- [Services](${root}/services/)`,
    ...(notes.length ? [`- [Notes](${root}/notes/)`] : []),
    `- [About](${root}/about/)`,
    `- [Contact](${root}/contact/)`,
    `- [AI view: this profile as a plain page](${root}/ai/)`,
    `- [Structured profile, schema.org JSON-LD](${root}/profile.json)`,
    `- [CV (PDF)](${root}/cv.pdf)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
