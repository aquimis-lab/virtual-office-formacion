/* Virtual Office Formación — Service Worker (PWA) — v7
   v7 (corrección «al descargar sale el ícono antiguo»): al activarse,
   este worker borra TODAS las cachés que no sean la suya — incluidas
   las de los workers de versiones anteriores del sitio que seguían
   registrados en los celulares del equipo — y reclama los clientes,
   así la instalación y la navegación pasan a la versión actual.
   Este archivo se sirve desde assets/, así que TODAS las rutas de
   abajo son relativas a assets/: la página principal es «../» /
   «../index.html» y el manifiesto y los íconos viven junto a este
   archivo («./…»). Antes las rutas apuntaban a un index.html dentro
   de assets/ que no existe, y la copia sin conexión nunca se guardaba.
   Estrategia segura para un tablero en vivo:
   - Navegaciones: primero red (siempre la versión más nueva del tablero);
     sin conexión, se sirve la última copia guardada.
   - Íconos y manifiesto (mismo origen): caché con revalidación.
   - Todo lo demás (Firebase, Firestore, fuentes, APIs) NO se intercepta:
     los datos en vivo siempre vienen de la red. */
"use strict";

var CACHE_NAME = "formacion-pwa-v8";
var PAGE_URL = "../index.html";
var CORE_ASSETS = [
  "../",
  PAGE_URL,
  "./manifest.webmanifest",
  "./apple-touch-icon.png",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      /* add individual: si un recurso falla, la instalación no se cae */
      return Promise.all(CORE_ASSETS.map(function (url) {
        return cache.add(url).catch(function () { /* sin conexión la primera vez */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* Solo mismo origen: Firebase/Firestore y CDNs van directo a la red */
  if (url.origin !== self.location.origin) return;

  /* Navegaciones: red primero, caché como respaldo sin conexión */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(PAGE_URL, copy); });
        return res;
      }).catch(function () {
        return caches.match(PAGE_URL).then(function (cached) {
          return cached || caches.match("../");
        });
      })
    );
    return;
  }

  /* Estáticos del shell (íconos, manifiesto): caché primero, red detrás */
  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
