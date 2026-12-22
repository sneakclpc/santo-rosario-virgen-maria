/* Permite rezar sin conexión. Sube la versión de CACHE al cambiar archivos.
   Estrategia: responde al instante con lo guardado y actualiza en segundo plano;
   así la app abre rápido aunque haya poca señal (en el carro, por ejemplo). */
const CACHE = "rosario-v15";
/* Grabaciones e imágenes que se guardan al usarlas (o con «Guardar para rezar sin conexión»).
   No se borran al publicar una versión nueva. Las grabaciones no se vuelven a pedir:
   si se graba de nuevo un audio con el mismo nombre, sube también este número. */
const MEDIOS = "rosario-medios-1";
const ARCHIVOS = [
  "./", "index.html", "css/styles.css", "js/tema.js", "js/data.js", "js/voz-natural.js", "js/salas-config.js", "js/salas.js", "js/qr.js", "js/app.js",
  "icon.svg", "manifest.webmanifest",
  "img/virgen-milagrosa.webp", "img/virgen-guadalupe.webp", "img/medalla-milagrosa.svg", "img/medalla-reverso.svg",
  "img/icono-192.png", "img/icono-512.png", "img/icono-recortable-512.png", "img/apple-touch-icon.png",
  "audio/silencio.wav", "audio/campana.wav",
  "fonts/lora.woff2", "fonts/lora-italic.woff2",
  "fonts/cormorant-garamond.woff2", "fonts/cormorant-garamond-italic.woff2",
];
const RAIZ = new URL("./", self.location.href).pathname;

// «reload»: pide cada archivo al servidor, no la copia que el navegador pueda tener guardada
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: "reload" })))));
});

// La app pide activar la versión nueva cuando la persona pulsa «Actualizar»
self.addEventListener("message", (e) => {
  if (e.data === "activar") self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== MEDIOS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(RAIZ)) return;
  const ruta = url.pathname.slice(RAIZ.length);
  // Solo la portada es la app; otra dirección (una imagen, la licencia…) se abre tal cual
  if (req.mode === "navigate" && ruta !== "" && ruta !== "index.html") return;
  if (ruta.startsWith("audio/")) { e.respondWith(responderAudio(req, url.origin + url.pathname)); return; }

  const clave = req.mode === "navigate" ? "index.html" : req;
  const destino = ruta.startsWith("img/") && !ARCHIVOS.includes(ruta) ? MEDIOS : CACHE;
  const deRed = fetch(req).then(async (r) => {
    if (r.status === 200) await guardar(destino, clave, r.clone());
    return r;
  });
  e.waitUntil(deRed.catch(() => {}));
  e.respondWith(caches.match(clave, { ignoreSearch: true }).then((guardado) => guardado || deRed));
});

// Si no queda espacio, la app sigue funcionando con lo que llega de la red
async function guardar(cache, clave, respuesta) {
  try { await (await caches.open(cache)).put(clave, respuesta); } catch (err) { /* sin espacio */ }
}

/* Audio: los navegadores lo piden por partes (cabecera Range) y Safari no lo reproduce si se le
   contesta con el archivo entero. Se guarda completo y se entrega solo la parte pedida. */
async function responderAudio(req, clave) {
  const r = (await caches.match(clave)) || (await bajarAudio(clave));
  const rango = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (r.status !== 200 || !rango || (!rango[1] && !rango[2])) return r;
  const datos = await r.arrayBuffer();
  const total = datos.byteLength;
  const desde = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
  const hasta = rango[1] && rango[2] ? Math.min(Number(rango[2]), total - 1) : total - 1;
  if (desde > hasta) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  return new Response(datos.slice(desde, hasta + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": r.headers.get("Content-Type") || "audio/mpeg",
      "Content-Length": String(hasta - desde + 1),
      "Content-Range": `bytes ${desde}-${hasta}/${total}`,
      "Accept-Ranges": "bytes",
    },
  });
}

// El reproductor y la descarga anticipada pueden pedir el mismo audio a la vez: se baja una sola vez
const bajando = new Map();
function bajarAudio(clave) {
  if (!bajando.has(clave)) {
    bajando.set(clave, fetch(clave).then(async (r) => {
      if (r.status === 200) await guardar(MEDIOS, clave, r.clone());
      return r;
    }).finally(() => bajando.delete(clave)));
  }
  return bajando.get(clave).then((r) => r.clone());
}
