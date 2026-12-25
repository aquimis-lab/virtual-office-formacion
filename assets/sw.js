/* Virtual Office Formación — Service Worker (PWA) — v22 mini Sofi 2026-12-11
   v36: refresh visual fuerte (misma estructura): rojo Tía con
   presencia en encabezados, cajón móvil, activos y botones;
   tintes pastel decorativos fuera; tarjetas y títulos con más
   presencia. La app se llama «Oficina Talento Humano» (solo
   marca visible). Sube la caché (v35 → v36).
   v35: mejora visual y de filtros (misma estructura): neutros sin
   pastel decorativo, panel de filtros compacto y fijo en modo app,
   cifras tabulares y transiciones suaves. Sube la caché (v34 → v35).
   v26: alertas propias demostrables ante las reglas, devueltas vigentes derivadas y Días en tienda por tramos con orden descendente. Caché v26.
   v25: Feedback — hasta 8 fotos por reporte, filtro de la
   ruta por día de control (5/30/60/80) y locales con código +
   nombre filtrables por código o nombre. Caché v25.
   v24: rol director de solo lectura (operación y Seguimiento
   completos, sin acciones ni secciones privadas). Caché v24.
   v23: Mensajes carga la conversación con los dos sentidos
   demostrables ante la regla (yo-persona y persona-yo; por
   chat_id a secas Firestore la rechazaba) y la mini Sofi lleva
   el icono Pixel Dos Cumbres en vez de audífonos. Caché v23.
   v22: botón rojo flotante de la mini Sofi tras el ingreso y
   su hoja de chat (cero pedidos hasta tocarlo; el Worker
   protegido es otro origen y este worker no lo intercepta).
   Sube la caché (v21 → v22).
   v21 observaciones y Feedback 2026-12-10
   v19: endurecimiento para uso concurrente del equipo (10+
   personas a la vez): las escuchas de Seguimiento y de
   Mensajes se re-suscriben solas con espera creciente si caen
   (una escucha muerta ya no congela el apartado hasta
   recargar), y al cerrar sesión el estado de suscripción de
   Seguimiento/Mensajes se reinicia de verdad (antes, al
   reingresar sin recargar, Seguimiento quedaba congelado con
   los datos de la sesión anterior). Sube la caché (v18 → v19).
   v18: corrección de la primera apertura con copia local —
   fondo claro desde el primer fotograma (nada de pantalla
   negra al abrir), el Inicio ya no pinta «0 de 0» falso
   mientras carga (muestra «Cargando tu planificación…»), el
   punto pasa a verde con los datos de la copia sin minutos de
   ámbar, la persistencia de Firestore va en pestaña única y
   las semillas ya no se disparan desde entregas de la copia
   local. Sube la caché (v17 → v18) para que los teléfonos
   tomen el arreglo en la próxima apertura.
   v17: publicación en GitHub Pages con «Por facilitador» en
   Semana, «Locales visitados» en Gastos, apertura con la copia
   local de Firestore (la app entra con lo guardado y sincroniza
   por detrás) y registro del worker desde la raíz (sw.js) para
   que por fin controle la página y fuerce la actualización al
   abrir. Sube la caché (v16 → v17) para descartar toda copia
   anterior en los teléfonos del equipo.
   v16: solo sube la versión de caché (v15 → v16) para forzar el
   refresco total de la app instalada: los teléfonos descartan la
   página guardada anterior y cargan la versión actual, que trae
   «Por facilitador» en Semana y «Locales visitados» en Gastos
   (publicado, pero varios equipos seguían viendo la copia vieja).
   La página, además, recarga una vez cuando el worker nuevo toma
   el control, así el cambio se ve en la misma apertura.
   v11: receptor push CRUDO (listener «push») independiente del SDK
   de Firebase: en iOS el handler onBackgroundMessage no pintaba la
   notificación, así que este listener la muestra siempre, con el
   mismo tag «ov-<seccion>» para no duplicar si el SDK también la
   pinta. Sube la caché (v10 → v11) para que los teléfonos tomen
   el worker nuevo al reabrir la app.
   v10: solo sube la versión de caché (v9 → v10) para forzar el
   refresco total de la app instalada: los teléfonos descartan la
   página cacheada anterior y cargan la versión actual.
   v9 (notificaciones push, lado app): este mismo worker recibe los
   push de FCM en segundo plano y pinta la notificación del sistema;
   al tocarla, enfoca la ventana abierta y le pasa la sección
   (data.seccion) por postMessage, o abre la app con el hash
   #seccion=… para que la página navegue a esa sección. Si los
   scripts de Firebase no cargan, la PWA sigue funcionando igual.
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

var CACHE_NAME = "formacion-pwa-v46";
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

/* ================= NOTIFICACIONES PUSH (FCM) — FONDO =================
   El emisor externo debe mandar mensajes SOLO de datos:
   data: { title, body, seccion } con seccion en
   «mensajes» | «mi-control» | «validacion» | «comunicados».
   Así este handler pinta la notificación una sola vez (si el
   mensaje trajera además bloque «notification», el SDK podría
   mostrarla por su cuenta y duplicarla). Todo va en try/catch:
   si Firebase no carga (sin conexión la primera vez, CDN caído),
   la PWA y su caché no se ven afectadas. */
try {
  importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");
  if (!firebase.apps || !firebase.apps.length) {
    firebase.initializeApp({
      apiKey: "AIzaSyBSlEnLUPDifkN1h-NRCFnngvXFgWKkA0g",
      authDomain: "virtual-office-formacion.firebaseapp.com",
      projectId: "virtual-office-formacion",
      storageBucket: "virtual-office-formacion.firebasestorage.app",
      messagingSenderId: "1071703301344",
      appId: "1:1071703301344:web:edcc28f0cad684ffd40485"
    });
  }
  var ovMessaging = firebase.messaging();
  ovMessaging.onBackgroundMessage(function (payload) {
    var data = (payload && payload.data) || {};
    var n = (payload && payload.notification) || {};
    var title = n.title || data.title || "Oficina Talento Humano";
    return self.registration.showNotification(title, {
      body: n.body || data.body || "",
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: "ov-" + (data.seccion || "general"),
      data: { seccion: data.seccion || "" }
    });
  });
} catch (e) { /* sin FCM en fondo: la PWA sigue igual */ }

/* ============ RECEPTOR PUSH CRUDO (v11) — SIN SDK ============
   Independiente del handler onBackgroundMessage de arriba: escucha
   el evento «push» directamente y muestra la notificación SIEMPRE.
   Motivo: en iOS el SDK de Firebase no pintaba la notificación
   (envíos FCM aceptados, token válido, permiso activo y nada en
   pantalla). Lee el payload en JSON con respaldo a texto plano y
   toma título/cuerpo de payload.notification o de payload.data
   (title/body). Usa el MISMO ícono, el MISMO tag «ov-<seccion>» y
   data.seccion que el handler del SDK: si el SDK también la
   pintara, el mismo tag la reemplaza en vez de duplicarla; si no
   la pinta, este listener garantiza que se muestre. */
self.addEventListener("push", function (event) {
  var payload = {};
  if (event.data) {
    try { payload = event.data.json() || {}; }
    catch (e) {
      try { payload = { data: { body: event.data.text() } }; }
      catch (e2) { payload = {}; }
    }
  }
  var data = (payload && payload.data) || {};
  var n = (payload && payload.notification) || {};
  var title = n.title || data.title || "Oficina Talento Humano";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: n.body || data.body || "",
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: "ov-" + (data.seccion || "general"),
      data: { seccion: data.seccion || "" }
    })
  );
});

/* Toque en la notificación: si ya hay una ventana de la app, se
   enfoca y se le pasa la sección por postMessage (la página escucha
   «ov-notif-nav»); si no, se abre la app con el hash #seccion=…,
   que la página lee al arrancar y convierte en navegación. */
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var data = event.notification.data || {};
  var seccion = data.seccion || "";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf(self.registration.scope) === 0 && "focus" in c) {
          if (seccion) { try { c.postMessage({ type: "ov-notif-nav", seccion: seccion }); } catch (e) {} }
          return c.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(self.registration.scope + (seccion ? "#seccion=" + encodeURIComponent(seccion) : ""));
      }
    })
  );
});
