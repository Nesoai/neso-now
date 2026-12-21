/* Return rate (Mallory, 11 Dec 2026, note #214). The NESO Live server rewrites index.html every hour, so the visit beacon is
   added here to every HTML page as it is served: one count per browser session, "new" or "back" from one mark kept in the
   visitor's own browser. Nothing about the visitor is sent. */
const SNIPPET = `<script>(function(){
  /* Visits (HQ › Coverage) and the return rate (HQ › Traffic), 11 Dec 2026: one count per browser session; "back" when
     this browser has been to this site before (one mark kept here, in localStorage). Nothing about the visitor is sent. */
  try { if (!sessionStorage.getItem("neso.v")) { sessionStorage.setItem("neso.v", "1"); var rv = ""; try { rv = localStorage.getItem("neso.seen") ? "back" : "new"; localStorage.setItem("neso.seen", "1"); } catch (e) { }
    navigator.sendBeacon("https://hq.nesohq.com/pub/visit", JSON.stringify({ site: location.hostname, r: rv })); } } catch (e) { }
})();</script>`;
/* Hacking tracker (Mallory, 20 Dec 2026, note #271): the server also rewrites the menu and sitemap.xml every hour, so the
   link to /hacking/ is added here as each page is served, after "Breaking now", and to the sitemap. */
const TRACKER = "https://now.nesohq.com/hacking/";
const LINK = '<a href="/hacking/">Hacking tracker</a>';
export async function onRequest(context) {
  const res = await context.next();
  const type = res.headers.get("content-type") || "";
  if (new URL(context.request.url).pathname === "/sitemap.xml" && res.status === 200) {
    const xml = await res.text(), h = new Headers(res.headers); h.delete("content-length"); h.delete("etag");
    return new Response(xml.includes(TRACKER) ? xml : xml.replace("</urlset>", `<url><loc>${TRACKER}</loc></url></urlset>`), { status: 200, headers: h });
  }
  if (!type.includes("text/html")) return res;
  return new HTMLRewriter().on('nav.top a[href="/breaking/"]', { element(el) { el.after(LINK, { html: true }); } })
    .on('footer.site a[href="/breaking/"]', { element(el) { el.after(LINK, { html: true }); } }).on("body", { element(el) { el.append(SNIPPET, { html: true }); } }).transform(res);
}
