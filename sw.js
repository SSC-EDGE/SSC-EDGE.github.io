/* SSC EDGE service worker: only speeds up images and shared libraries.
   Pages and every Supabase request always go to the network. */
const V = "ssc-edge-static-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => e.waitUntil((async () => {
  for(const k of await caches.keys()){
    if(k.startsWith("ssc-edge-static-") && k !== V) await caches.delete(k);
  }
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const r = e.request;
  if(r.method !== "GET") return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  const cdn = u.hostname === "cdn.jsdelivr.net" || u.hostname === "cdnjs.cloudflare.com";
  const image = same && /\.(png|jpg|jpeg|webp|svg|ico)$/i.test(u.pathname);
  if(!(cdn || image)) return;

  /* images and shared libraries: show the saved copy, refresh it in the background */
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r);
    const net = fetch(r).then(res => {
      if(res && (res.ok || res.type === "opaque")){ try{ c.put(r, res.clone()); }catch(err){} }
      return res;
    }).catch(() => null);
    if(hit){ e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
