// GestPer — guarda a app no telemóvel para abrir sem rede.
const VERSAO = 'gestper-4';
const ESSENCIAL = [
  './', './index.html', './ferramenta.html', './contagens.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(ESSENCIAL.map(u => c.add(new Request(u, {mode: u.startsWith('http') ? 'cors' : 'same-origin'})).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gestper-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                       // envio de dados: sempre pela rede
  if (u.hostname.includes('script.google')) return;     // servidor de dados: pela rede
  if (u.hostname.includes('arcgisonline') || u.hostname.includes('dgterritorio') || u.hostname.includes('openstreetmap')) return; // imagens: tratadas na app
  const pagina = r.mode === 'navigate' || u.pathname.endsWith('/index.html');
  const chave = /\/(ferramenta|contagens)\.html$/.test(u.pathname) ? '.' + u.pathname.slice(u.pathname.lastIndexOf('/')) : './index.html';
  if (pagina) { // rede primeiro, sem cache do navegador (para receber logo versões novas), guardado se não houver rede
    e.respondWith(fetch(u.href, {cache: 'no-cache'}).then(res => { const cp = res.clone(); caches.open(VERSAO).then(c => c.put(chave, cp)); return res; })
      .catch(() => caches.match(chave)));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSAO).then(c => c.put(r, cp)); } return res; })));
});
