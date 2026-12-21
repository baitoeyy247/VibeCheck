const allowed = new Set(["p", "h2", "h3", "strong", "b", "em", "ul", "ol", "li", "a", "br"]);

function escapeText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderRichText(source: string) {
  const trimmed = source.trim();
  if (!trimmed) return "";

  const looksRich = /<\/?(p|h2|h3|strong|b|em|ul|ol|li|a|br)\b/i.test(trimmed);
  if (!looksRich) {
    return trimmed
      .split(/\n{2,}/)
      .map((paragraph) => `<p>${escapeText(paragraph).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  const withoutBlocks = trimmed.replace(
    /<(script|style|iframe|object|embed|link|meta)\b[^>]*>[\s\S]*?<\/\1>/gi,
    "",
  );

  return withoutBlocks.replace(
    /<\/?([a-zA-Z0-9]+)(\s[^>]*)?\s*\/?>/g,
    (match, rawTag: string, rawAttrs: string | undefined) => {
      const tag = rawTag.toLowerCase();
      if (!allowed.has(tag)) return "";
      if (match.startsWith("</")) return tag === "br" ? "" : `</${tag}>`;
      if (tag === "br") return "<br>";
      if (tag !== "a") return `<${tag}>`;

      const hrefMatch = /href\s*=\s*("([^"]*)"|'([^']*)')/i.exec(rawAttrs ?? "");
      const href = hrefMatch?.[2] ?? hrefMatch?.[3] ?? "";
      if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) return "";
      return `<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer">`;
    },
  );
}
