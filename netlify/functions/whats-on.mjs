// Returns the next upcoming events from the public MOJOMUNDI Bookwhen page,
// one per class or workshop, for the "What's on" cards on the home page.
// Bookwhen is the source of truth: new events posted there appear on the
// site automatically. Responses are cached on Netlify's CDN for 30 minutes.
const BOOKWHEN = "https://bookwhen.com/mojomundi";
const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; MOJOMUNDI site)" };
const COUNT = 4;

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
   .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");

const SMALL = new Set(["a", "an", "and", "or", "of", "the", "to", "in", "on", "for", "with", "at", "by"]);
function titleCase(raw) {
  return decode(raw).trim().replace(/\s+:/g, ":").replace(/\s+/g, " ").toLowerCase()
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function excerpt(text, max = 150) {
  const clean = decode(text).replace(/[*_#>]/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max)).replace(/[,.;:!?-]+$/, "") + "…";
}

const text = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// Time range, location and the first paragraph of "Details" from the event page
async function eventDetails(url) {
  try {
    const html = await (await fetch(url, { headers: HEADERS })).text();
    const [, time, zone] = html.match(/event_header_info">[\s\S]*?class="time_span">([^<]+)<span class="timezone_label">([^<]*)/) || [];
    const location = (html.match(/fa-map-marker-alt[^>]*><\/i>([^<]+)/) || [])[1];
    const details = (html.match(/<h3 class="title">Details<\/h3>\s*<div class="markdown">\s*<p>([\s\S]*?)<\/p>/) || [])[1];
    return {
      ...(time ? { time: `${decode(time).trim()} ${(zone || "").trim()}`.trim() } : {}),
      location: location ? decode(location).trim() : "",
      summary: details ? excerpt(text(details)) : "",
    };
  } catch {
    return { location: "", summary: "" };
  }
}

export default async () => {
  try {
    const res = await fetch(BOOKWHEN, { headers: HEADERS });
    if (!res.ok) throw new Error(`Bookwhen responded ${res.status}`);
    const html = await res.text();

    const rows = html.split('data-hook="agenda_list_item"').slice(1);
    const seen = new Set();
    const events = [];
    for (const row of rows) {
      const id = (row.match(/data-event="(ev-([a-z0-9]+)-(\d{8})(\d{4})\d{2})"/) || []);
      const title = (row.match(/<td class="summary">\s*<button[^>]*>([\s\S]*?)<\/button>/) || [])[1];
      if (!id[1] || !title || seen.has(id[2])) continue;
      seen.add(id[2]);
      const [y, m, d] = [id[3].slice(0, 4), id[3].slice(4, 6), id[3].slice(6, 8)];
      const time = ((row.match(/class="time_span">\s*([^<]+)/) || [])[1] || "").trim();
      events.push({ title: titleCase(title), date: `${y}-${m}-${d}`, time, url: `${BOOKWHEN}/e/${id[1]}` });
      if (events.length === COUNT) break;
    }

    const details = await Promise.all(events.map((e) => eventDetails(e.url)));
    const body = events.map((e, i) => ({ ...e, ...details[i] }));

    return Response.json({ events: body }, {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, durable, s-maxage=1800, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("whats-on:", err);
    return Response.json({ events: [] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
};

export const config = { path: "/api/whats-on" };
