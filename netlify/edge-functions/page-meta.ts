import type { Config, Context } from "@netlify/edge-functions";

// Every page of the site is served from the same index.html. This swaps in
// each page's own title, description and canonical address before the HTML
// leaves Netlify, so search engines and link previews (LinkedIn, WhatsApp,
// etc.) see the right details without running any JavaScript.
// Keep in sync with PAGE_META in main.js, which updates the same tags when
// visitors move between pages in the browser.
const SITE = "https://mojomundi.com";

const PAGE_META: Record<string, { title: string; description: string }> = {
  journey: {
    title: "My Journey | Joanna Sullivan, MOJO MUNDI",
    description:
      "From founding Brussels' first sustainability agency to shamanic kundalini yoga and life leadership coaching: the story behind MOJO MUNDI.",
  },
  offerings: {
    title: "Offerings: The Elemental Reset and The Life Leadership Reset | MOJO MUNDI",
    description:
      "Shamanic kundalini yoga, breathwork and life path coaching with Joanna Sullivan. Private 1:1 or small group, online or in person in Brussels.",
  },
  retreats: {
    title: "Restorative Retreats in Ibiza | MOJO MUNDI",
    description:
      "Deep rest in sacred spaces. A five-day Divine Feminine retreat in Ibiza with shamanic kundalini yoga, breathwork, moon ceremony and sound healing.",
  },
  book: {
    title: "Women Leading Sustainability: The Feminine Shift | Joanna Sullivan",
    description:
      "Joanna Sullivan's book on the feminine method of leadership: systems thinking, connectedness and empathy, endorsed by sustainability leaders across policy and business.",
  },
  contact: {
    title: "Contact and Book a Call | MOJO MUNDI",
    description:
      "Book a call or send an enquiry about The Elemental Reset, The Life Leadership Reset, retreats or speaking with Joanna Sullivan.",
  },
};

const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function setMeta(html: string, attr: "name" | "property", key: string, value: string) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  return html.replace(re, `$1${escapeAttr(value)}$2`);
}

export default async (request: Request, context: Context) => {
  const response = await context.next();
  if (!(response.headers.get("content-type") || "").includes("text/html")) return response;

  const page = new URL(request.url).pathname.replace(/^\/|\/$/g, "");
  const meta = PAGE_META[page];
  if (!meta) return response;

  const url = `${SITE}/${page}`;
  let html = await response.text();
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(meta.title)}</title>`);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  html = setMeta(html, "name", "description", meta.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", meta.title);
  html = setMeta(html, "property", "og:description", meta.description);
  html = setMeta(html, "name", "twitter:title", meta.title);
  html = setMeta(html, "name", "twitter:description", meta.description);

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, { status: response.status, headers });
};

export const config: Config = {
  path: ["/journey", "/offerings", "/retreats", "/book", "/contact",
         "/journey/", "/offerings/", "/retreats/", "/book/", "/contact/"],
};
