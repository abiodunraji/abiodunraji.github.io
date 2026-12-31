// Built from `site` in astro.config.mjs, so moving to a custom domain needs no edit here.
import type { APIRoute } from "astro";
import { base } from "../lib/facts";

export const GET: APIRoute = ({ site }) =>
  new Response(["User-agent: *", "Allow: /", "", `Sitemap: ${base(site)}/sitemap-index.xml`, ""].join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
