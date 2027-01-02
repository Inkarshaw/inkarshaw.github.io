const CACHE='cdr-analyzer-v85';
const CORE=[
  '/cdranalysis/',
  '/cdranalysis/index.html',
  '/cdranalysis/vendor/xlsx.full.min.js',
  '/cdranalysis/vendor/chart.umd.js',
  '/cdranalysis/vendor/leaflet.css',
  '/cdranalysis/vendor/leaflet.js',
  '/cdranalysis/vendor/leaflet-heat.js',
  '/cdranalysis/cdr-parser-worker.js',
  '/cdranalysis/css/cdr-components.css?v=85',
  '/cdranalysis/css/nexus-ui.css',
  '/cdranalysis/js/core.js?v=85',
  '/cdranalysis/js/identity.js',
  '/cdranalysis/js/parser.js?v=85',
  '/cdranalysis/js/filters.js?v=85',
  '/cdranalysis/js/dashboard.js',
  '/cdranalysis/js/records.js',
  '/cdranalysis/js/excelview.js',
  '/cdranalysis/js/contacts-insights.js',
  '/cdranalysis/js/contacts-extras.js',
  '/cdranalysis/js/contacts.js',
  '/cdranalysis/js/locations.js',
  '/cdranalysis/js/devices.js?v=84',
  '/cdranalysis/js/movement.js?v=85',
  '/cdranalysis/js/network.js',
  '/cdranalysis/js/linkanalysis.js',
  '/cdranalysis/js/analysis.js?v=85',
  '/cdranalysis/js/reports.js?v=85',
  '/cdranalysis/js/workspace.js?v=85',
  '/cdranalysis/js/case.js',
  '/cdranalysis/js/router.js',
  '/cdranalysis/js/diagnostics.js?v=84',
  '/cdranalysis/js/ui.js?v=84',
  '/cdranalysis/js/app.js?v=85',
  '/cdranalysis/js/event-common-contacts.js',
  '/cdranalysis/js/relationship.js',
  '/cdranalysis/js/investigation-leads.js'
];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cdr-analyzer-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  const isNavigation=event.request.mode==='navigate'||(url.origin===location.origin&&url.pathname.startsWith('/cdranalysis'));
  if(isNavigation){
    event.respondWith(fetch(event.request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;}).catch(()=>caches.match(event.request).then(r=>r||caches.match('/cdranalysis/index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;})));
});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting();if(event.data&&event.data.type==='GET_VERSION')event.source?.postMessage?.({type:'CDR_VERSION',version:CACHE});});
