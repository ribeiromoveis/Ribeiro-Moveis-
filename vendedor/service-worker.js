// ============================================
// SERVICE WORKER - ENVIAR CATÁLOGOS (PWA do vendedor)
// ============================================
// Guarda a "casca" do app (HTML/ícones) para abrir rápido e funcionar
// como aplicativo instalado. O service worker é obrigatório para o
// Android instalar como app de verdade (e não só como atalho).
// ============================================

const CACHE = 'ribeiro-vendedor-v3';

const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

// Instala e guarda a casca do app
self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.open(CACHE)
            .then(function(cache) { return cache.addAll(ASSETS); })
            .then(function() { return self.skipWaiting(); })
    );
});

// Remove caches antigos ao atualizar
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(keys.filter(function(k) { return k !== CACHE; })
                                   .map(function(k) { return caches.delete(k); }));
        }).then(function() { return self.clients.claim(); })
    );
});

// Estratégia: REDE primeiro (sempre pega a versão nova do app e os preços
// atualizados); se estiver sem internet, usa o que ficou guardado.
// Outros domínios (Supabase, fontes, ícones) vão direto pra rede.
self.addEventListener('fetch', function(event) {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(req).then(function(resp) {
            const copy = resp.clone();
            caches.open(CACHE).then(function(c) { c.put(req, copy); }).catch(function() {});
            return resp;
        }).catch(function() {
            return caches.match(req).then(function(cached) {
                return cached || caches.match('./index.html');
            });
        })
    );
});
