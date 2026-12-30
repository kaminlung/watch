// Link previews (WhatsApp, iMessage and so on). Runs on Cloudflare Pages, only for the start page "/".
// Chat apps read the page but do not run its JavaScript, so for a shared link (?movie=ID, ?tv=ID or ?person=ID)
// this puts the title and picture into the page before it is sent. Everything else is the normal index.html.
// If TMDB is slow or fails, the normal page is sent without a preview.
const IMG = "https://image.tmdb.org/t/p/";
const JOBS = {Acting:"Actor", Directing:"Director", Writing:"Writer", Production:"Producer"};
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

// One line of at most 200 characters, cut after a whole word (chat apps show about two lines).
function shorten(s, max = 200){
  s = (s || "").replace(/\s+/g, " ").trim();
  return s.length <= max ? s : s.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:.]+$/, "") + "…";
}

export function sharedItem(url){
  const q = new URL(url).searchParams, kind = ["tv", "movie", "person"].find(k => q.has(k)); // same order as openFromLink
  return kind && /^\d{1,9}$/.test(q.get(kind)) ? {kind, id:q.get(kind)} : null;
}

export function previewTags({kind, id}, d, origin, tryWide){
  const name = d.title || d.name;
  if(!name) return "";
  const year = (d.release_date || d.first_air_date || "").slice(0, 4);
  // WhatsApp shows a big picture at its full height, so an upright or square one fills the screen. Movies and shows
  // get a wide picture. People get a small square around the face, which should show next to the text.
  const wide = kind !== "person" || tryWide; // tryWide: ?wide=1, only to compare on the test address
  const [image, width, height] = d.backdrop_path ? [IMG + "w1280" + d.backdrop_path, 1280, 720]
    : d.poster_path ? [IMG + "w1000_and_h563_bestv2" + d.poster_path, 1000, 563]
    : !d.profile_path ? []
    : wide ? [IMG + "w1000_and_h563_face" + d.profile_path, 1000, 563]
    : [IMG + "w180_and_h180_face" + d.profile_path, 180, 180];
  // The film's own description, or how a person's biography starts. Without one, a general line.
  const text = shorten(d.overview || d.biography) || (kind === "person"
    ? [JOBS[d.known_for_department], "See where to watch their movies and shows"].filter(Boolean).join(" · ")
    : "See where to watch this " + (kind === "tv" ? "show" : "movie"));
  const tags = {
    "og:type": kind === "person" ? "profile" : kind === "tv" ? "video.tv_show" : "video.movie",
    "og:site_name": "Where to watch",
    "og:url": origin + "/?" + kind + "=" + id,
    "og:title": name + (year ? " (" + year + ")" : ""),
    "og:description": text,
  };
  if(image) Object.assign(tags, {"og:image":image, "og:image:width":width, "og:image:height":height});
  return Object.entries(tags).map(([k, v]) => '\n<meta property="' + k + '" content="' + esc(v) + '">').join("")
    + '\n<meta name="twitter:card" content="' + (image && wide ? "summary_large_image" : "summary") + '">';
}

export async function onRequestGet({request, env, next}){
  const item = sharedItem(request.url);
  if(!item) return next();
  const {origin} = new URL(request.url);
  const page = await env.ASSETS.fetch(new Request(origin + "/")); // a fresh request, so it never answers "304 not changed" without a page
  if(!page.ok) return page;
  let html = await page.text();
  try{
    const key = html.match(/TMDB_KEY = "(\w+)"/)[1]; // the same key the app uses, so it is changed in one place
    const r = await fetch("https://api.themoviedb.org/3/" + item.kind + "/" + item.id + "?api_key=" + key,
      {signal:AbortSignal.timeout(2500), cf:{cacheTtl:86400, cacheEverything:true}});
    if(r.ok){
      const tags = previewTags(item, await r.json(), origin, new URL(request.url).searchParams.has("wide"));
      html = html.replace("</title>", m => m + tags);
    }
  }catch{}
  const headers = new Headers(page.headers);
  headers.delete("etag"); headers.delete("content-length"); // they belong to the unchanged file
  return new Response(html, {status:200, headers});
}
