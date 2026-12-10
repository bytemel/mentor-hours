// Gives /b and /m pages their own title and share preview, so a booking link pasted in WhatsApp
// names the board instead of the generic Mentor Hours card. Pure, so it is tested offline.
export const SITE = "https://mentor-hours.vercel.app";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Function replacers, so a "$" in a programme name is never read as a replacement pattern.
export function withMeta(html, { title, description, url, heading, noindex }) {
  const t = esc(title), d = esc(description), u = esc(url);
  let out = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + d)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + t)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + d)
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + u)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + u);
  if (heading) out = out.replace(/(<h1 id="title">)[^<]*/, (_, a) => a + esc(heading));
  if (noindex) out = out.replace("</head>", () => '  <meta name="robots" content="noindex">\n</head>');
  return out;
}

export function metaFor(view, slug, board) {
  const name = String(board.title || "").slice(0, 80);
  const host = String(board.host || "").slice(0, 60);
  const url = `${SITE}/${view}/${slug}`;
  if (view === "b") return { title: `Book: ${name}`, description: `Run by ${host}. Pick an open slot with a mentor and book it in a minute. Times are East Africa Time.`, url, heading: name };
  return { title: `Manage: ${name}`, description: `Manage view for ${name}.`, url, heading: name, noindex: true };
}

// Which page a request is for: from the rewrite's query, or from the path itself.
export function pageTarget(url, views) {
  const u = new URL(url);
  const m = u.pathname.match(/^\/([a-z])\/([a-z0-9]{3,16})\/?$/i);
  const view = u.searchParams.get("view") || m?.[1] || "";
  const slug = (u.searchParams.get("slug") || m?.[2] || "").toLowerCase();
  return views.includes(view) && /^[a-z0-9]{3,16}$/.test(slug) ? { view, slug } : null;
}
