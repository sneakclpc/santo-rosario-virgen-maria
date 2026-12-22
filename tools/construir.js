/* Copia a dist/ solo los archivos que usa la app, para publicarla en AWS Amplify (ver amplify.jsonc).
   GitHub Pages no lo necesita: publica la carpeta tal como está.
   Uso: node tools/construir.js */
"use strict";
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..");
const SALIDA = path.join(RAIZ, "dist");
const PUBLICAR = ["index.html", "sw.js", "manifest.webmanifest", "icon.svg", "LICENSE", "css", "js", "img", "audio", "fonts"];

fs.rmSync(SALIDA, { recursive: true, force: true });
fs.mkdirSync(SALIDA);
PUBLICAR.forEach((n) => fs.cpSync(path.join(RAIZ, n), path.join(SALIDA, n), { recursive: true }));

// Si falta un archivo que el service worker guarda al instalar, la app no funcionaría sin conexión:
// mejor que falle la publicación y siga en línea la versión anterior.
const sw = fs.readFileSync(path.join(SALIDA, "sw.js"), "utf8");
const lista = /const ARCHIVOS = \[([\s\S]*?)\];/.exec(sw)[1].match(/"[^"]+"/g).map((t) => JSON.parse(t));
const grabaciones = fs.readFileSync(path.join(SALIDA, "js/voz-natural.js"), "utf8").match(/audio\/voz\/[\w-]+\.mp3/g) || [];
const imagenes = fs.readFileSync(path.join(SALIDA, "js/app.js"), "utf8").match(/img\/[\w/-]+\.(?:webp|svg|png|jpg)/g) || [];
const faltan = [...new Set(lista.concat(grabaciones, imagenes))].filter((a) => !fs.existsSync(path.join(SALIDA, a)));
if (faltan.length) {
  console.error("Faltan archivos:\n  " + faltan.join("\n  "));
  process.exit(1);
}

let total = 0, cuantos = 0;
(function medir(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) medir(p); else { total += fs.statSync(p).size; cuantos++; }
  });
})(SALIDA);
console.log(`dist/ listo: ${cuantos} archivos, ${(total / 1048576).toFixed(1)} MB`);
