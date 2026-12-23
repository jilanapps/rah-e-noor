/* Rah-e-Noor service worker — offline-first app shell (v3.0).
   Caches the core files so the app opens without internet.
   Only SAME-ORIGIN GET requests are handled; every external API (prayer times,
   OpenStreetMap location, Quran audio …) always goes straight to the network. */
const CACHE='rahenoor-v3-0-7';
const SHELL=[
  './','./index.html','./book-toc.js','./manifest.json',
  './privacy-policy.html','./icon-192.png','./icon-512.png',
  './css/v3.css','./img/hero-haramain.webp','./js/v3.js','./js/rn-data.js','./js/di-bg.js','./js/wali-data.js','./js/wali.js','./js/quran-plus.js','./js/quran-mushaf.js',
  './fonts/NotoNastaliqUrdu-Regular.woff2','./fonts/NotoNaskhArabic-Regular.woff2',
  './fonts/NotoNaskhArabic-Bold.woff2','./fonts/AmiriQuran.woff2','./fonts/DigitalKhattIndoPak.woff2',
  './js/pdf.min.js','./js/pdf.worker.min.js'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin)return; // external: network only, never cached
  if(/\.(apk|aab|mp3)$/.test(u.pathname))return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});}
      return r;
    }).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error())))
  );
});
