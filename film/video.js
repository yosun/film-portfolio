export function parseVideoUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }

  const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const segments = url.pathname.split("/").filter(Boolean);
  const isYoutube =
    hostname === "youtu.be" ||
    hostname === "youtube.com" ||
    hostname.endsWith(".youtube.com") ||
    hostname === "youtube-nocookie.com" ||
    hostname.endsWith(".youtube-nocookie.com");

  if (isYoutube) {
    let id = hostname === "youtu.be" ? segments[0] : url.searchParams.get("v");
    if (!id) {
      const markerIndex = segments.findIndex((part) =>
        ["embed", "shorts", "live", "v"].includes(part.toLowerCase()),
      );
      if (markerIndex >= 0) id = segments[markerIndex + 1];
    }
    if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    embed.searchParams.set("autoplay", "1");
    embed.searchParams.set("playsinline", "1");
    embed.searchParams.set("rel", "0");
    return { platform: "YouTube", embedUrl: embed.toString(), watchUrl: url.href };
  }

  const isVimeo = hostname === "vimeo.com" || hostname.endsWith(".vimeo.com");
  if (isVimeo) {
    let idIndex = -1;
    for (let index = 0; index < segments.length; index += 1) {
      if (/^\d+$/.test(segments[index])) idIndex = index;
    }
    if (idIndex < 0) return null;
    const id = segments[idIndex];
    const privateHash = url.searchParams.get("h") ||
      (segments[idIndex + 1] && !/^\d+$/.test(segments[idIndex + 1])
        ? segments[idIndex + 1]
        : "");
    const embed = new URL(`https://player.vimeo.com/video/${id}`);
    embed.searchParams.set("app_id", "122963");
    if (privateHash) embed.searchParams.set("h", privateHash);
    embed.searchParams.set("autoplay", "1");
    embed.searchParams.set("title", "0");
    embed.searchParams.set("byline", "0");
    embed.searchParams.set("portrait", "0");
    embed.searchParams.set("dnt", "1");
    return { platform: "Vimeo", embedUrl: embed.toString(), watchUrl: url.href };
  }

  return null;
}
