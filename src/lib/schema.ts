// schema.org structured data, built from the same facts the pages show. Markup must match the
// visible page, so nothing here is invented: every field is read from cv.json, projects.json or site.json.
import { identity, contact, offers, skillTopics, work, base as baseOf } from "./facts";
import site from "../data/site.json";

export type PageKind = "WebPage" | "ProfilePage" | "CollectionPage" | "ContactPage";

export interface Crumb {
  name: string;
  path: string;
}

export interface PageLd {
  kind: PageKind;
  url: string;
  name: string;
  description: string;
  crumbs?: Crumb[];
  /** Extra entity the page is mainly about, e.g. one case study. */
  mainEntity?: Record<string, unknown>;
}

/** The entity graph: one person, the service they offer, and the website, tied together by @id. */
export function identityGraph(siteUrl: URL | string | undefined) {
  const root = baseOf(siteUrl);
  const id = (frag: string) => `${root}/#${frag}`;
  const [givenName, ...rest] = identity.brand.split(" ");
  const address = { "@type": "PostalAddress", addressLocality: identity.place.split(",")[0].trim(), addressCountry: "NG" };

  const person = {
    "@type": "Person",
    "@id": id("person"),
    name: identity.brand,
    alternateName: [...new Set([identity.fullName, identity.knownAs])].filter((n) => n && n !== identity.brand),
    givenName,
    familyName: rest.join(" "),
    jobTitle: identity.role,
    description: identity.heroLine,
    url: `${root}/`,
    image: `${root}/biodun-raji.jpg`,
    address,
    knowsAbout: skillTopics,
    sameAs: [contact.github, contact.linkedin].filter(Boolean),
  };

  const service = {
    "@type": "ProfessionalService",
    "@id": id("studio"),
    name: `${identity.brand}: software engineering`,
    description: identity.heroLine,
    url: `${root}/`,
    image: `${root}/og.png`,
    founder: { "@id": id("person") },
    address,
    areaServed: "Worldwide",
    availableLanguage: "English",
    serviceType: ["Full-stack web development", "Mobile app development", "AI agent development", "Production hardening", "Process automation"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: site.offersTitle,
      itemListElement: offers.map((o) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: o.title, description: `${o.desc} Typical timeline: ${o.timeline}.` },
      })),
    },
  };

  const website = {
    "@type": "WebSite",
    "@id": id("website"),
    url: `${root}/`,
    name: identity.brand,
    inLanguage: "en",
    publisher: { "@id": id("person") },
  };

  return { root, id, nodes: [person, service, website] };
}

export function pageGraph(siteUrl: URL | string | undefined, page: PageLd) {
  const { root, id, nodes } = identityGraph(siteUrl);
  const pageId = `${page.url}#webpage`;
  const node: Record<string, unknown> = {
    "@type": page.kind,
    "@id": pageId,
    url: page.url,
    name: page.name,
    description: page.description,
    inLanguage: "en",
    isPartOf: { "@id": id("website") },
    about: { "@id": id("person") },
  };
  if (page.kind === "ProfilePage") node.mainEntity = { "@id": id("person") };
  if (page.mainEntity) node.mainEntity = page.mainEntity;
  const graph: Record<string, unknown>[] = [...nodes, node];
  if (page.crumbs?.length) {
    const list = [{ name: identity.brand, path: "/" }, ...page.crumbs];
    node.breadcrumb = { "@id": `${pageId}-crumbs` };
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageId}-crumbs`,
      itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${root}${c.path}` })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** A note as an article written by the person. */
export function articleEntity(siteUrl: URL | string | undefined, n: { title: string; description: string; date: Date; url: string }) {
  const { id } = identityGraph(siteUrl);
  const iso = n.date.toISOString().slice(0, 10);
  return {
    "@type": "Article",
    headline: n.title,
    description: n.description,
    datePublished: iso,
    dateModified: iso,
    inLanguage: "en",
    author: { "@id": id("person") },
    publisher: { "@id": id("person") },
    mainEntityOfPage: n.url,
  };
}

/** A case study as a creative work made by the person. */
export function caseEntity(siteUrl: URL | string | undefined, slug: string) {
  const { id } = identityGraph(siteUrl);
  const w = work.find((x) => x.slug === slug);
  if (!w) return undefined;
  return {
    "@type": "CreativeWork",
    name: w.name,
    description: w.tagline,
    url: w.url,
    creator: { "@id": id("person") },
    keywords: w.stack.join(", "),
  };
}
