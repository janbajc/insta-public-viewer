// Converts a username, path or Instagram URL to its public embed URL.
// Returns null when the input has no embeddable equivalent.
function toEmbedUrl(input) {
  const base = "https://www.instagram.com";
  const reserved = new Set([
    "accounts", "explore", "stories", "direct", "reels", "reel", "p", "tv",
    "about", "legal", "developer", "api", "web",
  ]);

  let text = (input || "").trim().replace(/^@/, "");
  if (!text) return null;
  if (/^(www\.)?instagram\.com(\/|$)/i.test(text)) text = "https://" + text;

  let url;
  try {
    url = new URL(text, base + "/");
  } catch {
    return null;
  }
  if (!/^(www\.)?instagram\.com$/i.test(url.hostname)) return null;

  const post = url.pathname.match(/^\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  if (post) return `${base}/${post[1]}/${post[2]}/embed/captioned/`;

  const user = url.pathname.match(/^\/([\w.]{1,30})(?:\/|$)/);
  if (user && !reserved.has(user[1].toLowerCase())) {
    return `${base}/${user[1]}/embed/`;
  }
  return null;
}

if (typeof module !== "undefined") module.exports = { toEmbedUrl };
