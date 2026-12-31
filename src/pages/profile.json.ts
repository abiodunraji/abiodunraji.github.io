// The same entity graph the pages embed, as one standalone schema.org file for machines.
import type { APIRoute } from "astro";
import { identityGraph } from "../lib/schema";

export const GET: APIRoute = ({ site }) => {
  const { nodes } = identityGraph(site);
  return new Response(JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }, null, 2), {
    headers: { "Content-Type": "application/ld+json; charset=utf-8" },
  });
};
