#!/usr/bin/env node
/* Voz natural del Rosario: lista de los textos fijos que se graban y manifiesto para la app.

   Voz usada: «Marisol» (preset 75e72cd5-011b-4130-a474-e8b1ab341f04), modelo text2speech_v2,
   variante elevenlabs, en Higgsfield. Precio: 0,15 créditos por cada bloque de 50 letras.

   Uso (desde la raíz del proyecto):
     node tools/voz-natural.js lista        → tools/voz-natural-lista.json (id, texto, letras, créditos)
     node tools/voz-natural.js manifiesto   → js/voz-natural.js con los audios que ya existen en audio/voz/

   La app busca cada frase por su texto EXACTO: si un texto de js/data.js cambia, esa frase
   deja de coincidir y se lee con la voz del teléfono hasta que se vuelva a grabar.
   Las plantillas de abajo deben ser iguales a las de textoHablado() en js/app.js. */
"use strict";
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..");
const D = new Function(
  fs.readFileSync(path.join(RAIZ, "js/data.js"), "utf8") +
    "; return { ORACIONES, MISTERIOS, TRES_AVES, ORDINALES, trozosLetanias };"
)();
const { ORACIONES, MISTERIOS, TRES_AVES, ORDINALES, trozosLetanias } = D;
const ADJ = { gozosos: "Gozoso", luminosos: "Luminoso", dolorosos: "Doloroso", gloriosos: "Glorioso" };
const SIN_ACENTOS = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function textosFijos() {
  const lista = [];
  const add = (id, texto) => { if (!lista.some((x) => x.texto === texto)) lista.push({ id, texto }); };

  for (const k in ORACIONES) add("oracion-" + k.toLowerCase(), ORACIONES[k].texto);
  TRES_AVES.forEach((a, i) => {
    const t = ORACIONES.avemaria.texto;
    add(`avemaria-saludo-${i + 1}`, a.saludo + "," + t.slice("Dios te salve, María,".length));
    add("nota-" + SIN_ACENTOS(a.virtud), `Por la virtud de la ${a.virtud}.`);
  });
  add("nota-papa", "Por las intenciones del Santo Padre.");

  Object.keys(ADJ).forEach((g) => add("inicio-" + g, `${MISTERIOS[g].nombre}. Pongámonos en presencia de Dios, Padre, Hijo y Espíritu Santo.`));
  add("inicio-completo", "Rosario completo. Pongámonos en presencia de Dios, Padre, Hijo y Espíritu Santo.");
  add("inicio-silencio", "De la mano de María, Madre de Dios y Madre nuestra, guardemos unos segundos de silencio para disponer el corazón y ofrecer este Santo Rosario por nuestras intenciones.");
  add("fin", "Bendito sea Dios. Has terminado el Santo Rosario. A Jesús por María.");

  Object.keys(ADJ).forEach((g) => MISTERIOS[g].lista.forEach((m, i) =>
    add(`anuncio-${g}-${i + 1}`, `${ORDINALES[i]} Misterio ${ADJ[g]}: ${m.titulo}. Fruto del misterio: ${m.fruto}.`)));

  trozosLetanias().forEach((t, i) => add(`letanias-${i + 1}`, t));
  return lista;
}

const creditos = (t) => Math.ceil(t.length / 50) * 0.15;
// Lo que se envía a grabar: igual que voz.trozos() en js/app.js, sin las marcas «V.»/«R.» ni comillas
const hablado = (t) => t.replace(/^[VR]\.\s*/gm, "").replace(/[«»]/g, "").trim();
const modo = process.argv[2];

if (modo === "lista") {
  const lista = textosFijos().map((x) => {
    const h = hablado(x.texto);
    return Object.assign(x, { hablado: h, letras: h.length, creditos: +creditos(h).toFixed(2) });
  });
  fs.writeFileSync(path.join(__dirname, "voz-natural-lista.json"), JSON.stringify(lista, null, 1) + "\n");
  const total = lista.reduce((a, x) => a + x.creditos, 0);
  console.log(`${lista.length} audios, ${lista.reduce((a, x) => a + x.letras, 0)} letras, ${total.toFixed(2)} créditos`);
} else if (modo === "manifiesto") {
  const audios = {};
  textosFijos().forEach(({ id, texto }) => {
    if (fs.existsSync(path.join(RAIZ, "audio/voz", id + ".mp3"))) audios[texto] = `audio/voz/${id}.mp3`;
  });
  const js =
    "/* Generado por tools/voz-natural.js: no editar a mano.\n" +
    "   Texto exacto que se lee → grabación con voz natural (Marisol, ElevenLabs vía Higgsfield). */\n" +
    "const VOZ_NATURAL = " + JSON.stringify(audios, null, 1) + ";\n";
  fs.writeFileSync(path.join(RAIZ, "js/voz-natural.js"), js);
  console.log(`${Object.keys(audios).length} audios en el manifiesto`);
} else {
  console.log("Uso: node tools/voz-natural.js lista | manifiesto");
  process.exit(1);
}
