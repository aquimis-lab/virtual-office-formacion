/* Oficina Virtual — mantenimiento UX (2026-12-10).
   Sirve únicamente la pantalla de mantenimiento en navegaciones.
   No borra IndexedDB, almacenamiento de Firestore ni credenciales.
   Conserva solo una caché propia de mantenimiento. */
"use strict";
var CACHE_NAME = "formacion-pwa-mantenimiento-2026-12-10";
self.addEventListener("install", function(event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache) {
    return cache.add(new Request("./index.html", {cache:"reload"})).catch(function(){});
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(event) {
  event.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(key){ if(key!==CACHE_NAME) return caches.delete(key); }));
  }).then(function(){ return self.clients.claim(); }).then(function(){
    return self.clients.matchAll({type:"window", includeUncontrolled:true});
  }).then(function(clients){
    return Promise.all(clients.map(function(client){
      if ("navigate" in client) return client.navigate(client.url).catch(function(){});
    }));
  }));
});
self.addEventListener("fetch", function(event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url; try { url = new URL(req.url); } catch(e) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    event.respondWith(fetch(new Request("./index.html", {cache:"reload"})).then(function(res){
      var copy=res.clone(); caches.open(CACHE_NAME).then(function(c){c.put("./index.html",copy);}); return res;
    }).catch(function(){ return caches.match("./index.html"); }));
  }
});
