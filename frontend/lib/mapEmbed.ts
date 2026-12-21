export function mapSearchQuery(mapUrl: string, location: string) {
  const fromMap = placeFromMapUrl(mapUrl);
  if (fromMap) return fromMap;
  return location.trim();
}

export function mapEmbedUrl(query: string, locale: "th" | "en") {
  const place = query.trim();
  if (!place) return "";
  return `https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=15&hl=${locale}&output=embed`;
}

function placeFromMapUrl(mapUrl: string) {
  const trimmed = mapUrl.trim();
  if (!trimmed) return "";

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return "";
  }

  const query = url.searchParams.get("query") ?? url.searchParams.get("q");
  if (query?.trim()) return query.trim();

  const at = url.href.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (at) return `${at[1]},${at[2]}`;

  const place = url.pathname.match(/\/place\/([^/]+)/);
  if (!place?.[1]) return "";
  return decodeURIComponent(place[1].replace(/\+/g, " ")).trim();
}
