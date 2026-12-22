/* =========================================================
   Santo Rosario — lógica de la app
   ========================================================= */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const $ = (sel, root = document) => root.querySelector(sel);

  // Imagen de la Virgen según la fecha: el día de una fiesta mariana se muestra esa
  // advocación; si no, la del mes mariano; y si no, la Milagrosa.
  // Para probar otra fecha: ?fecha=12-08 (mes-día) o ?mes=5 en la dirección.
  // Todas son obras reales de dominio público (créditos en index.html y README).
  const VIRGENES = {
    milagrosa: { img: "img/virgen-milagrosa.webp", nombre: "Nuestra Señora de la Medalla Milagrosa" },
    guadalupe: { img: "img/virgen-guadalupe.webp", nombre: "Nuestra Señora de Guadalupe" },
    madreDeDios: { img: "img/virgen-madre-de-dios.webp", nombre: "Santa María, Madre de Dios" },
    lourdes: { img: "img/virgen-lourdes.webp", nombre: "Nuestra Señora de Lourdes" },
    anunciacion: { img: "img/virgen-anunciacion.webp", nombre: "La Anunciación del Señor" },
    visitacion: { img: "img/virgen-visitacion.webp", nombre: "La Visitación de la Virgen María" },
    carmen: { img: "img/virgen-carmen.webp", nombre: "Nuestra Señora del Carmen" },
    asuncion: { img: "img/virgen-asuncion.webp", nombre: "La Asunción de la Virgen María" },
    reina: { img: "img/virgen-reina.webp", nombre: "Santa María Reina" },
    dolores: { img: "img/virgen-dolores.webp", nombre: "Nuestra Señora de los Dolores" },
    rosario: { img: "img/virgen-rosario.webp", nombre: "Nuestra Señora del Rosario" },
    aparecida: { img: "img/virgen-aparecida.webp", nombre: "Nuestra Señora Aparecida" },
    inmaculada: { img: "img/virgen-inmaculada.webp", nombre: "La Inmaculada Concepción" },
  };
  const CALENDARIO = {
    defecto: { virgen: "milagrosa", nota: "" },
    meses: {
      5: { virgen: "inmaculada", nota: "Mayo, mes de María" },
      10: { virgen: "rosario", nota: "Octubre, mes del Santo Rosario · 7 de octubre" },
      12: { virgen: "guadalupe", nota: "Diciembre, mes de la Virgen de Guadalupe · 12 de diciembre" },
    },
    dias: {
      "01-01": { virgen: "madreDeDios", nota: "Hoy, 1 de enero, solemnidad de Santa María, Madre de Dios" },
      "02-11": { virgen: "lourdes", nota: "Hoy, 11 de febrero, Nuestra Señora de Lourdes" },
      "03-25": { virgen: "anunciacion", nota: "Hoy, 25 de marzo, solemnidad de la Anunciación del Señor" },
      "05-31": { virgen: "visitacion", nota: "Hoy, 31 de mayo, fiesta de la Visitación de la Virgen María" },
      "07-16": { virgen: "carmen", nota: "Hoy, 16 de julio, Nuestra Señora del Carmen" },
      "08-15": { virgen: "asuncion", nota: "Hoy, 15 de agosto, solemnidad de la Asunción de la Virgen María" },
      "08-22": { virgen: "reina", nota: "Hoy, 22 de agosto, Santa María Reina" },
      "09-15": { virgen: "dolores", nota: "Hoy, 15 de septiembre, Nuestra Señora de los Dolores" },
      "10-07": { virgen: "rosario", nota: "Hoy, 7 de octubre, Nuestra Señora del Rosario" },
      "10-12": { virgen: "aparecida", nota: "Hoy, 12 de octubre, Nuestra Señora Aparecida" },
      "12-08": { virgen: "inmaculada", nota: "Hoy, 8 de diciembre, solemnidad de la Inmaculada Concepción" },
      "12-12": { virgen: "guadalupe", nota: "Hoy, 12 de diciembre, fiesta de Nuestra Señora de Guadalupe" },
    },
  };
  function virgenDeHoy() {
    const hoy = new Date();
    let mes = hoy.getMonth() + 1, dia = hoy.getDate();
    try {
      const url = new URLSearchParams(location.search);
      const fecha = /^(\d{1,2})-(\d{1,2})$/.exec(url.get("fecha") || "");
      const soloMes = /^\d{1,2}$/.test(url.get("mes") || "") ? Number(url.get("mes")) : 0;
      if (fecha && fecha[1] >= 1 && fecha[1] <= 12 && fecha[2] >= 1 && fecha[2] <= 31) { mes = Number(fecha[1]); dia = Number(fecha[2]); }
      else if (soloMes >= 1 && soloMes <= 12) { mes = soloMes; dia = 0; }
    } catch (e) { /* nada */ }
    const clave = String(mes).padStart(2, "0") + "-" + String(dia).padStart(2, "0");
    const entrada = CALENDARIO.dias[clave] || CALENDARIO.meses[mes] || CALENDARIO.defecto;
    return Object.assign({}, VIRGENES[entrada.virgen], { nota: entrada.nota });
  }
  let VIRGEN = virgenDeHoy();

  // Obra de arte de cada misterio (dominio público; créditos en index.html y README):
  // se ve en el centro del rosario durante su decena y en el anuncio del misterio.
  const IMAGENES_MISTERIOS = {
    gozosos: ["img/virgen-anunciacion.webp", "img/virgen-visitacion.webp", "img/misterios/gozosos-3.webp", "img/misterios/gozosos-4.webp", "img/misterios/gozosos-5.webp"],
    luminosos: [1, 2, 3, 4, 5].map((n) => `img/misterios/luminosos-${n}.webp`),
    dolorosos: [1, 2, 3, 4, 5].map((n) => `img/misterios/dolorosos-${n}.webp`),
    gloriosos: ["img/misterios/gloriosos-1.webp", "img/misterios/gloriosos-2.webp", "img/misterios/gloriosos-3.webp", "img/virgen-asuncion.webp", "img/virgen-reina.webp"],
  };
  // Imagen del centro del rosario para un paso: la del misterio que se reza o, al comienzo y al final, la Virgen del día
  const imagenDelPaso = (p) => (p && p.grupo && typeof p.misterio === "number" ? IMAGENES_MISTERIOS[p.grupo][p.misterio] : VIRGEN.img);

  const OPCIONES = [
    { grupo: "Al comenzar", items: [
      { id: "apertura", label: "Señor, ábreme los labios", def: false },
      { id: "contricion", label: "Acto de contrición", def: true },
      { id: "credo", label: "Credo", def: true },
    ]},
    { grupo: "En cada misterio", items: [
      { id: "meditaciones", label: "Meditación y cita bíblica", def: true },
      { id: "profunda", label: "Meditación profunda, para contemplar con calma", def: false },
      { id: "fatima", label: "Oración de Fátima", def: true },
      { id: "jaculatoria", label: "Jaculatoria «María, Madre de gracia»", def: false },
    ]},
    { grupo: "Al terminar", items: [
      { id: "papa", label: "Por las intenciones del Papa", def: true },
      { id: "salve", label: "Salve", def: true },
      { id: "letanias", label: "Letanías Lauretanas", def: true },
      { id: "bajoTuAmparo", label: "Bajo tu amparo", def: false },
      { id: "senoraMia", label: "Consagración «Oh Señora mía»", def: false },
      { id: "acordaos", label: "Acordaos", def: false },
      { id: "benditaPureza", label: "Bendita sea tu pureza", def: false },
      { id: "sanMiguel", label: "Oración a San Miguel", def: false },
      { id: "oracionFinal", label: "Oración final del Rosario", def: true },
    ]},
    { grupo: "Escuchar en voz alta", id: "grupoVoz", items: [
      { id: "audio", label: "Leer las oraciones en voz alta", def: false },
      { id: "autoAvance", label: "Avanzar solo al terminar cada oración (manos libres)", def: true },
    ]},
    { grupo: "Pantalla", id: "grupoPantalla", items: [
      { id: "noche", label: "Modo noche (colores suaves y oscuros)", def: false },
    ]},
    { grupo: "Sin conexión", id: "grupoSinConexion", items: [] },
  ];

  // Oraciones finales opcionales, en el orden en que se rezan
  const FINALES = ["bajoTuAmparo", "senoraMia", "acordaos", "benditaPureza", "sanMiguel", "oracionFinal"];

  const LETRAS = [
    { valor: 1, nombre: "Normal" },
    { valor: 1.15, nombre: "Grande" },
    { valor: 1.3, nombre: "Muy grande" },
    { valor: 1.5, nombre: "Enorme" },
  ];

  /* Libros bíblicos → página del texto de la Biblia de Navarra publicado por EWTN */
  const LIBROS = {
    Mt: { url: "54-mateo", nombre: "Mateo" },
    Mc: { url: "53-marcos", nombre: "Marcos" },
    Lc: { url: "51-lucas", nombre: "Lucas" },
    Jn: { url: "43-juan", nombre: "Juan" },
    Hch: { url: "20-hechos", nombre: "Hechos de los Apóstoles" },
    Ap: { url: "64-apocalipsis", nombre: "Apocalipsis" },
  };

  function partesCita(ref) {
    return ref.split(";").map((r) => {
      const m = r.trim().match(/^(\S+)\s+(\d+),\s*([\d-]+)$/);
      if (!m || !LIBROS[m[1]]) return null;
      return { libro: LIBROS[m[1]], cap: m[2], vers: m[3], texto: r.trim() };
    }).filter(Boolean);
  }

  function citaHablada(ref) {
    return partesCita(ref).map((p) =>
      `${p.libro.nombre}, capítulo ${p.cap}, ` +
      (p.vers.includes("-") ? `versículos ${p.vers.replace("-", " al ")}` : `versículo ${p.vers}`)
    ).join("; y ");
  }

  const ADJ = { gozosos: "Gozoso", luminosos: "Luminoso", dolorosos: "Doloroso", gloriosos: "Glorioso" };
  const COMPLETO = ["gozosos", "luminosos", "dolorosos", "gloriosos"];
  const CLAVES_MISTERIOS = Object.keys(MISTERIOS).concat("completo");

  /* ---------- almacenamiento seguro ---------- */
  const store = {
    get(k) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* nada */ } },
  };

  let hoy = new Date();
  let misterioDelDia = MISTERIOS_POR_DIA[hoy.getDay()];

  const PREDETERMINADA = Object.assign(
    { misterios: misterioDelDia, intencion: "", voz: "", velocidad: 0.95, letra: 1 },
    Object.fromEntries(OPCIONES.flatMap((g) => g.items.map((o) => [o.id, o.def])))
  );

  // Solo acepta claves conocidas y del tipo esperado: unos datos guardados
  // dañados o de otra versión nunca deben romper la app.
  function sanear(guardado) {
    const c = Object.assign({}, PREDETERMINADA);
    if (!guardado || typeof guardado !== "object" || Array.isArray(guardado)) return c;
    Object.keys(PREDETERMINADA).forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(guardado, k) && typeof guardado[k] === typeof PREDETERMINADA[k]) {
        c[k] = guardado[k];
      }
    });
    if (!CLAVES_MISTERIOS.includes(c.misterios)) c.misterios = misterioDelDia;
    c.intencion = c.intencion.slice(0, 400);
    c.voz = c.voz.slice(0, 200);
    if (!(c.velocidad >= 0.5 && c.velocidad <= 1.5)) c.velocidad = PREDETERMINADA.velocidad;
    if (!LETRAS.some((l) => l.valor === c.letra)) c.letra = 1;
    return c;
  }

  function leerProgreso() {
    const p = store.get("rosario.progreso");
    if (!p || typeof p !== "object" || typeof p.actual !== "number" || typeof p.fecha !== "number") return null;
    if (!(p.actual > 0) || Date.now() - p.fecha > 1000 * 60 * 60 * 12 || Date.now() < p.fecha) return null;
    return { cfg: sanear(p.cfg), actual: Math.floor(p.actual), etiqueta: typeof p.etiqueta === "string" ? p.etiqueta.slice(0, 120) : "" };
  }

  const config = sanear(store.get("rosario.config"));
  // Al abrir la app se proponen siempre los misterios del día
  config.misterios = misterioDelDia;

  let pasos = [];
  let actual = 0;

  // En el teléfono la app puede quedar abierta varios días: al volver a ella se ponen
  // los misterios y la imagen del día que es. Devuelve true si el día cambió.
  function ponerAlDia() {
    const ahora = new Date();
    if (ahora.toDateString() === hoy.toDateString()) return false;
    hoy = ahora;
    misterioDelDia = MISTERIOS_POR_DIA[hoy.getDay()];
    PREDETERMINADA.misterios = misterioDelDia;
    config.misterios = misterioDelDia;
    VIRGEN = virgenDeHoy();
    pintarVirgenInicio();
    return true;
  }

  /* =========================================================
     Construcción de la secuencia de oraciones
     ========================================================= */
  function gruposDe(cfg) {
    return cfg.misterios === "completo" ? COMPLETO : [cfg.misterios];
  }

  function nombreRosario(clave) {
    return clave === "completo" ? "Rosario completo" : MISTERIOS[clave].nombre;
  }

  function construirPasos(cfg) {
    const s = [];
    const grupos = gruposDe(cfg);
    let vuelta = 0;
    const add = (o) => s.push(Object.assign({ vuelta }, o));

    add({ cuenta: "cruz", tipo: "intro", fase: "Ofrecimiento" });
    add({ cuenta: "cruz", oracion: "senal", fase: "Inicio" });
    if (cfg.apertura) add({ cuenta: "cruz", oracion: "apertura", fase: "Inicio" });
    if (cfg.contricion) add({ cuenta: "cruz", oracion: "contricion", fase: "Inicio" });
    if (cfg.credo) add({ cuenta: "cruz", oracion: "credo", fase: "Inicio" });
    add({ cuenta: "p1", oracion: "padrenuestro", fase: "Inicio" });
    TRES_AVES.forEach((a, i) =>
      add({
        cuenta: "s" + (i + 1), oracion: "avemaria", fase: "Inicio",
        nota: "Por la virtud de la " + a.virtud, saludo: a.saludo, contador: [i + 1, 3],
      })
    );
    add({ cuenta: "p2", oracion: "gloria", fase: "Inicio" });

    grupos.forEach((grupo, v) => {
      vuelta = v;
      for (let m = 0; m < 5; m++) {
        // En el Rosario completo, cada nueva vuelta empieza en la medalla
        const grande = m === 0 ? (v === 0 ? "p2" : "medalla") : "l" + m;
        const despues = m < 4 ? "l" + (m + 1) : "medalla";
        add({ cuenta: grande, tipo: "misterio", misterio: m, grupo });
        add({ cuenta: grande, oracion: "padrenuestro", misterio: m, grupo });
        for (let k = 0; k < 10; k++) {
          add({ cuenta: `d${m}-${k}`, oracion: "avemaria", misterio: m, grupo, contador: [k + 1, 10] });
        }
        add({ cuenta: despues, oracion: "gloria", misterio: m, grupo, cierre: true });
        if (cfg.fatima) add({ cuenta: despues, oracion: "fatima", misterio: m, grupo, cierre: true });
        if (cfg.jaculatoria) add({ cuenta: despues, oracion: "jaculatoria", misterio: m, grupo, cierre: true });
      }
    });

    if (cfg.papa) {
      const nota = "Por las intenciones del Santo Padre";
      add({ cuenta: "medalla", oracion: "padrenuestro", fase: "Conclusión", nota });
      add({ cuenta: "medalla", oracion: "avemaria", fase: "Conclusión", nota });
      add({ cuenta: "medalla", oracion: "gloria", fase: "Conclusión", nota });
    }
    if (cfg.salve) add({ cuenta: "medalla", oracion: "salve", fase: "Conclusión" });
    if (cfg.letanias) {
      add({ cuenta: "medalla", tipo: "letanias", fase: "Conclusión" });
      add({ cuenta: "medalla", oracion: "oracionLetanias", fase: "Conclusión" });
    }
    FINALES.forEach((id) => { if (cfg[id]) add({ cuenta: "medalla", oracion: id, fase: "Conclusión" }); });
    add({ cuenta: "cruz", oracion: "senalFinal", fase: "Conclusión" });
    add({ cuenta: "cruz", tipo: "fin", fase: "Amén" });
    return s;
  }

  /* =========================================================
     Rosario gráfico (SVG)
     ========================================================= */
  const cuentasSVG = {}; // id -> <g>

  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  let imagenCentro = null; // <image> del óvalo central del rosario

  function dibujarRosario(svg) {
    svg.textContent = "";
    const W = 400, H = 700;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const defs = el("defs", {}, svg);
    const grad = (id, stops, opts = {}) => {
      const g = el("radialGradient", Object.assign({ id, cx: "35%", cy: "30%", r: "75%" }, opts), defs);
      stops.forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, g));
    };
    grad("perla", [["0%", "#ffffff"], ["55%", "#eef3fb"], ["100%", "#bfcfe6"]]);
    grad("perlaRezada", [["0%", "#ffffff"], ["50%", "#d7e6f7"], ["100%", "#8fb0d8"]]);
    grad("oro", [["0%", "#fffaf0"], ["50%", "#f1dfb0"], ["100%", "#c9a75c"]]);
    grad("oroRezado", [["0%", "#fff8e6"], ["45%", "#ecd08a"], ["100%", "#b38d3a"]]);
    grad("halo", [["0%", "rgba(255,236,170,0.95)"], ["60%", "rgba(255,236,170,0.35)"], ["100%", "rgba(255,236,170,0)"]], { cx: "50%", cy: "50%", r: "50%" });
    // Cuenta en la que se está rezando: rosa, distinta de las perlas y de las cuentas doradas
    grad("actual", [["0%", "#fff7f9"], ["45%", "#f7bfd0"], ["100%", "#d4708f"]]);
    grad("haloActual", [["0%", "rgba(240,150,180,0.85)"], ["55%", "rgba(246,184,204,0.4)"], ["100%", "rgba(246,184,204,0)"]], { cx: "50%", cy: "50%", r: "50%" });
    const lin = el("linearGradient", { id: "cruzOro", x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
    [["0%", "#fff6dc"], ["45%", "#e6c97f"], ["100%", "#b8924a"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, lin));
    const recorte = el("clipPath", { id: "ovaloVirgen" }, defs);
    el("ellipse", { cx: 200, cy: 190, rx: 94, ry: 141 }, recorte);
    const f = el("filter", { id: "sombra", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    el("feDropShadow", { dx: "0", dy: "1.2", stdDeviation: "1.2", "flood-color": "#8a7a5a", "flood-opacity": "0.35" }, f);

    // Lazo en forma de gota, como cuelga un rosario de verdad: redondo arriba
    // y con los dos hilos juntándose abajo, en la medalla.
    const cx = 200, cy = 215, rx = 214, ry = 176;
    const curva = (u) => [cx + rx * Math.sin(u) * Math.sin(u / 2), cy + ry * Math.cos(u)];
    // Se recorre por longitud de arco para que las cuentas queden a la misma distancia
    const N = 1200, pts = [], largo = [0];
    for (let i = 0; i <= N; i++) pts.push(curva((i / N) * Math.PI * 2));
    for (let i = 1; i <= N; i++) largo.push(largo[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = largo[N];
    const enLargo = (s) => {
      let i = 1;
      while (i < N && largo[i] < s) i++;
      const a = (s - largo[i - 1]) / (largo[i] - largo[i - 1] || 1);
      return [pts[i - 1][0] + a * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + a * (pts[i][1] - pts[i - 1][1])];
    };

    // Nuestra Señora en el centro del rosario, en un óvalo con halo y marco dorado,
    // en la parte ancha del lazo. La imagen es la de la fecha (ver CALENDARIO); durante
    // cada misterio, pintarEstado() pone la obra de ese misterio (IMAGENES_MISTERIOS).
    el("ellipse", { cx, cy: 190, rx: 116, ry: 166, fill: "url(#halo)" }, svg);
    imagenCentro = el("image", {
      href: VIRGEN.img, x: cx - 94, y: 49, width: 188, height: 282,
      preserveAspectRatio: "xMidYMid slice", "clip-path": "url(#ovaloVirgen)",
      class: "virgen", "aria-hidden": "true",
    }, svg);
    // Sin conexión y sin la obra guardada, vuelve la Virgen del día en lugar de un óvalo vacío
    imagenCentro.addEventListener("error", () => { if (imagenCentro.getAttribute("href") !== VIRGEN.img) imagenCentro.setAttribute("href", VIRGEN.img); });
    el("ellipse", { cx, cy: 190, rx: 94, ry: 141, class: "marco-virgen" }, svg);

    // Cadena del lazo
    el("path", { d: "M" + pts.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join(" L") + " Z", class: "cadena" }, svg);

    // Orden de las cuentas en el círculo, saliendo de la medalla
    const lazo = [];
    for (let m = 0; m < 5; m++) {
      for (let k = 0; k < 10; k++) lazo.push({ id: `d${m}-${k}`, grande: false });
      if (m < 4) lazo.push({ id: "l" + (m + 1), grande: true });
    }
    const peso = (c) => (c.grande ? 1.8 : 1);
    const total = lazo.reduce((a, c) => a + peso(c), 0);
    const hueco = 26; // largo de cadena libre a cada lado de la medalla
    const rango = L - hueco * 2;
    let acc = 0;
    lazo.forEach((c) => {
      const centro = acc + peso(c) / 2;
      acc += peso(c);
      [c.x, c.y] = enLargo(hueco + (centro / total) * rango);
    });

    // Colgante: cadena vertical
    const medallaY = cy + ry + 20;
    el("line", { x1: cx, y1: medallaY, x2: cx, y2: 604, class: "cadena" }, svg);

    const capa = el("g", {}, svg);
    lazo.forEach((c) => cuenta(capa, c.id, c.x, c.y, c.grande ? 10.5 : 7, c.grande));

    // Colgante (de arriba abajo): p2, s3, s2, s1, p1, cruz
    cuenta(capa, "p2", cx, medallaY + 60, 10.5, true);
    cuenta(capa, "s3", cx, medallaY + 89, 7, false);
    cuenta(capa, "s2", cx, medallaY + 109, 7, false);
    cuenta(capa, "s1", cx, medallaY + 129, 7, false);
    cuenta(capa, "p1", cx, medallaY + 160, 10.5, true);

    medalla(capa, cx, medallaY);
    cruz(capa, cx, 604);
  }

  function hacerBoton(g, id) {
    g.setAttribute("class", "cuenta");
    g.setAttribute("tabindex", "-1");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", tituloCuenta(id));
    g.dataset.id = id;
    g.addEventListener("click", () => irACuenta(id));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); irACuenta(id); }
    });
    cuentasSVG[id] = g;
  }

  function cuenta(parent, id, x, y, r, grande) {
    const g = el("g", {}, parent);
    hacerBoton(g, id);
    g.classList.add(grande ? "grande" : "pequena");
    el("circle", { cx: x, cy: y, r: r + 12, class: "brillo" }, g);
    el("circle", { cx: x, cy: y, r, class: "perla", filter: "url(#sombra)" }, g);
    el("circle", { cx: x, cy: y, r: r + 5, class: "anillo" }, g);
    el("ellipse", { cx: x - r * 0.32, cy: y - r * 0.38, rx: r * 0.32, ry: r * 0.2, class: "reflejo" }, g);
    el("title", {}, g).textContent = tituloCuenta(id);
  }

  function medalla(parent, x, y) {
    const g = el("g", {}, parent);
    hacerBoton(g, "medalla");
    g.classList.add("medalla");
    // Medalla Milagrosa (anverso), dibujada en img/medalla-milagrosa.svg
    const w = 42, h = 54.6;
    el("ellipse", { cx: x, cy: y, rx: w / 2 + 10, ry: h / 2 + 10, class: "brillo" }, g);
    el("image", { href: "img/medalla-milagrosa.svg", x: x - w / 2, y: y - h / 2, width: w, height: h, filter: "url(#sombra)" }, g);
    el("ellipse", { cx: x, cy: y, rx: w / 2 + 2, ry: h / 2 + 1.5, class: "aro" }, g);
    el("title", {}, g).textContent = tituloCuenta("medalla");
  }

  function cruz(parent, x, top) {
    const g = el("g", {}, parent);
    hacerBoton(g, "cruz");
    g.classList.add("crucifijo");
    const largo = 82, ancho = 52, grosor = 9, brazoY = top + 24;
    el("circle", { cx: x, cy: brazoY, r: 34, class: "brillo" }, g);
    // Rayos de gloria
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r1 = 15, r2 = i % 2 ? 22 : 27;
      el("line", {
        x1: x + r1 * Math.cos(a), y1: brazoY + r1 * Math.sin(a),
        x2: x + r2 * Math.cos(a), y2: brazoY + r2 * Math.sin(a), class: "rayo",
      }, g);
    }
    const d =
      `M${x - grosor / 2} ${top} h${grosor} v${brazoY - top - grosor / 2} h${ancho / 2 - grosor / 2} v${grosor} ` +
      `h-${ancho / 2 - grosor / 2} v${largo - (brazoY - top) - grosor / 2} h-${grosor} ` +
      `v-${largo - (brazoY - top) - grosor / 2} h-${ancho / 2 - grosor / 2} v-${grosor} h${ancho / 2 - grosor / 2} z`;
    el("path", { d, fill: "url(#cruzOro)", stroke: "#a9853f", "stroke-width": 1, filter: "url(#sombra)", "stroke-linejoin": "round" }, g);
    // Remates redondeados en los extremos
    [[x, top], [x - ancho / 2, brazoY], [x + ancho / 2, brazoY], [x, top + largo]].forEach(([px, py]) =>
      el("circle", { cx: px, cy: py, r: 5.5, fill: "url(#cruzOro)", stroke: "#a9853f", "stroke-width": 1 }, g)
    );
    el("circle", { cx: x, cy: brazoY, r: 3, fill: "#fff6dc", stroke: "#a9853f", "stroke-width": 0.8 }, g);
    el("title", {}, g).textContent = tituloCuenta("cruz");
  }

  function tituloCuenta(id) {
    if (id === "cruz") return "Crucifijo: Señal de la Cruz y Credo";
    if (id === "medalla") return "Medalla Milagrosa: final del quinto misterio y conclusión del Rosario";
    if (id === "p1") return "Padre Nuestro";
    if (/^s\d$/.test(id)) return `Ave María ${id[1]} de 3`;
    if (id === "p2") return "Gloria y primer misterio";
    if (/^l\d$/.test(id)) return `Final del ${ORDINALES[+id[1] - 1].toLowerCase()} misterio y ${ORDINALES[+id[1]].toLowerCase()} misterio`;
    const [m, k] = id.slice(1).split("-").map(Number);
    return `${ORDINALES[m]} misterio, Ave María ${k + 1} de 10`;
  }

  function pintarEstado() {
    const vActual = pasos[actual].vuelta;
    const idActual = pasos[actual].cuenta;
    const hayAntes = new Set();
    const proximaVuelta = {};
    pasos.forEach((p, i) => {
      if (i < actual) hayAntes.add(p.cuenta);
      else if (i > actual && !(p.cuenta in proximaVuelta)) proximaVuelta[p.cuenta] = p.vuelta;
    });
    for (const id in cuentasSVG) {
      const g = cuentasSVG[id];
      const esActual = id === idActual;
      // Rezada: ya se pasó por ella y no vuelve a usarse en esta misma vuelta del Rosario
      const rezada = !esActual && hayAntes.has(id) && proximaVuelta[id] !== vActual;
      g.classList.toggle("actual", esActual);
      g.classList.toggle("rezada", rezada);
      g.setAttribute("tabindex", esActual ? "0" : "-1");
      if (esActual) g.setAttribute("aria-current", "step"); else g.removeAttribute("aria-current");
    }
    const img = imagenDelPaso(pasos[actual]);
    if (imagenCentro && imagenCentro.getAttribute("href") !== img) imagenCentro.setAttribute("href", img);
  }

  /* =========================================================
     Panel de oración
     ========================================================= */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function parrafos(texto) {
    return texto
      .split("\n\n")
      .map((p) => `<p>${p.split("\n").map(esc).join("<br>")}</p>`)
      .join("");
  }

  function nombreMisterio(m, grupo) {
    return `${ORDINALES[m]} Misterio ${ADJ[grupo]}`;
  }

  function textoOracion(clave) {
    const o = ORACIONES[clave];
    return o.texto;
  }

  // Texto que se reza en el paso: en las tres primeras Avemarías el saludo
  // trinitario se integra en la oración («Dios te salve, María, Hija de Dios Padre, llena eres…»).
  function textoPaso(p) {
    const t = textoOracion(p.oracion);
    if (p.saludo && t.startsWith("Dios te salve, María,")) return p.saludo + "," + t.slice("Dios te salve, María,".length);
    return t;
  }

  function htmlOracion(p) {
    return `<div class="oracion">${parrafos(textoPaso(p))}</div>`;
  }

  function enlaceBiblia(c) {
    return `<a href="https://www.ewtn.com/es/biblia/${c.libro.url}/${c.cap}" target="_blank" rel="noopener noreferrer">${esc(c.texto)}</a>`;
  }

  // Meditación breve (un párrafo) o profunda (tres), según la opción elegida
  const meditacionDe = (mis) => (config.profunda && mis.profunda ? mis.profunda : [mis.meditacion]);

  function tarjetaMisterio(m, grupo, enAnuncio) {
    const mis = MISTERIOS[grupo].lista[m];
    const cita = mis.cita.texto
      ? `<blockquote class="cita-texto">${parrafos(mis.cita.texto)}</blockquote>`
      : `<p class="sintesis">${esc(mis.sintesis)}</p>`;
    const cuerpo = config.meditaciones
      ? `
        <div class="bloque">
          <h3><span class="icono" aria-hidden="true">✦</span> Lectura bíblica · <span class="ref">${esc(mis.cita.ref)}</span></h3>
          ${cita}
          <p class="fuente">Leer el pasaje completo en la Biblia de Navarra: ${partesCita(mis.cita.ref).map(enlaceBiblia).join(" · ")}</p>
        </div>
        <div class="bloque">
          <h3><span class="icono" aria-hidden="true">✦</span> Meditación</h3>
          ${meditacionDe(mis).map((t) => `<p class="meditacion">${esc(t)}</p>`).join("")}
        </div>`
      : "";
    if (enAnuncio) {
      return `
      <div class="misterio-card abierta">
        <p class="mc-fruto mc-fruto-anuncio">Fruto del misterio: ${esc(mis.fruto)}</p>
        ${cuerpo}
      </div>`;
    }
    return `
      <details class="misterio-card">
        <summary>
          <span class="mc-num">${nombreMisterio(m, grupo)}</span>
          <span class="mc-titulo">${esc(mis.titulo)}</span>
          <span class="mc-fruto">Fruto: ${esc(mis.fruto)}</span>
        </summary>
        ${cuerpo}
      </details>`;
  }

  function puntosDecena(n, total) {
    let h = `<div class="puntos" role="img" aria-label="${n} de ${total}">`;
    for (let i = 1; i <= total; i++) h += `<span class="${i < n ? "hecho" : i === n ? "ahora" : ""}"></span>`;
    return h + "</div>";
  }

  function etiquetaPaso(p) {
    if (p.tipo === "intro") return "Ofrecimiento";
    if (p.tipo === "misterio") return "Anuncio del misterio";
    if (p.tipo === "letanias") return "Letanías Lauretanas";
    if (p.tipo === "fin") return "Amén";
    const o = ORACIONES[p.oracion];
    const partes = [];
    if (p.cierre) partes.push(`Final del ${nombreMisterio(p.misterio, p.grupo)}`);
    else if (p.misterio !== undefined) partes.push(nombreMisterio(p.misterio, p.grupo));
    else if (p.fase) partes.push(p.fase);
    // Espacios que no se cortan: «Ave María 4 de 10» nunca se parte en dos líneas
    if (p.contador) partes.push(`${o.titulo} ${p.contador[0]} de ${p.contador[1]}`.replace(/ /g, " "));
    return partes.join(" · ");
  }

  function renderPaso() {
    const p = pasos[actual];
    const panel = $("#contenido");
    let html = "";
    if (p.grupo) document.body.dataset.misterio = p.grupo; // en el Rosario completo cambia en cada vuelta

    if (p.tipo === "intro") {
      const intencion = config.intencion.trim();
      const ayuda = puedoMover()
        ? "Toca <strong>Siguiente</strong>, desliza o pulsa una cuenta del rosario para avanzar."
        : "Quien guía avanza por todos: tu pantalla lo sigue sola.";
      html = `
        <h2>${esc(nombreRosario(config.misterios))}</h2>
        <p class="lead">Pongámonos en presencia de Dios, Padre, Hijo y Espíritu Santo. De la mano de María,
        Madre de Dios y Madre nuestra, guardemos unos segundos de silencio para disponer el corazón
        y ofrecer este Santo Rosario por nuestras intenciones.</p>
        ${intencion ? `<div class="intencion"><span>${enSala() ? "Intención de la sala" : "Mi intención"}</span><p>${esc(intencion)}</p></div>` : ""}
        <p class="ayuda">${ayuda}</p>`;
    } else if (p.tipo === "misterio") {
      const mis = MISTERIOS[p.grupo].lista[p.misterio];
      html = `
        <img class="misterio-img" src="${imagenDelPaso(p)}" alt="${esc(mis.titulo)}" width="200" height="300">
        <p class="anuncio">${nombreMisterio(p.misterio, p.grupo)}</p>
        <h2>${esc(mis.titulo)}</h2>
        ${tarjetaMisterio(p.misterio, p.grupo, true)}`;
    } else if (p.tipo === "letanias") {
      html = `<h2>Letanías de la Santísima Virgen</h2>` + renderLetanias();
    } else if (p.tipo === "fin") {
      html = `
        <img class="fin-virgen" src="${VIRGEN.img}" alt="${esc(VIRGEN.nombre)}" width="120" height="180">
        <h2>Bendito sea Dios</h2>
        <p class="lead">Has terminado el Santo Rosario. Que la Virgen María, Madre de Dios,
        presente tus intenciones a su Hijo Jesucristo, y que la gracia de la Santísima Trinidad
        permanezca siempre contigo.</p>
        <p class="jaculatoria-fin">«Ad Iesum per Mariam» — A Jesús por María</p>
        <div class="acciones-fin">
          ${enSala()
            ? `<button class="btn primario" id="btnSalaFin" type="button">${soyAnfitrion() ? "Cerrar la sala para todos" : "Salir de la sala"}</button>`
            : `<button class="btn primario" id="btnOtraVez" type="button">Rezar de nuevo</button>`}
          <button class="btn suave" id="btnCompartirFin" type="button">Compartir esta app</button>
        </div>`;
    } else {
      const o = ORACIONES[p.oracion];
      html = `
        <h2>${esc(o.titulo)}</h2>
        ${p.nota ? `<p class="nota">${esc(p.nota)}</p>` : ""}
        ${p.contador ? puntosDecena(p.contador[0], p.contador[1]) : ""}
        ${htmlOracion(p)}
        ${p.misterio !== undefined ? tarjetaMisterio(p.misterio, p.grupo, false) : ""}`;
    }

    if (p.cuenta === "medalla" && p.fase === "Conclusión") {
      html += `
        <figure class="medallas">
          <img src="img/medalla-milagrosa.svg" alt="Medalla Milagrosa, anverso" width="200" height="260">
          <img src="img/medalla-reverso.svg" alt="Medalla Milagrosa, reverso" width="200" height="260">
          <figcaption>Medalla Milagrosa · anverso y reverso</figcaption>
        </figure>`;
    }

    const etiqueta = etiquetaPaso(p);
    $("#etiqueta").textContent = etiqueta;
    panel.innerHTML = html;
    const obra = panel.querySelector(".misterio-img");
    if (obra) obra.addEventListener("error", () => obra.remove()); // sin conexión: el anuncio queda solo con el texto
    panel.classList.remove("entrar");
    void panel.offsetWidth; // reinicia la animación
    panel.classList.add("entrar");
    $(".panel-scroll").scrollTop = 0;
    // En móvil, si el usuario bajó leyendo, vuelve al inicio del texto
    const arriba = $("#panel").getBoundingClientRect().top;
    if (window.matchMedia("(max-width: 860px)").matches && arriba < 0) window.scrollBy({ top: arriba - 8 });

    const otra = $("#btnOtraVez");
    if (otra) otra.addEventListener("click", () => volverAInicio(true));
    const finSala = $("#btnSalaFin");
    if (finSala) finSala.addEventListener("click", () => salirDeSala(false));
    const comp = $("#btnCompartirFin");
    if (comp) comp.addEventListener("click", compartir);

    const ultimo = actual === pasos.length - 1;
    $("#btnAnterior").disabled = actual === 0;
    $("#btnSiguiente").textContent = ultimo ? "Terminar" : "Siguiente";
    const pct = Math.round((actual / (pasos.length - 1)) * 100);
    $("#progreso").style.width = pct + "%";
    $("#progreso").parentElement.setAttribute("aria-valuenow", String(pct));

    pintarEstado();
    pintarBotonVoz();
    if (config.audio) leerPasoEnVoz();
    if (enSala()) return; // en grupo no se guarda «continuar donde ibas»
    if (ultimo) store.del("rosario.progreso");
    else store.set("rosario.progreso", { cfg: config, actual, fecha: Date.now(), etiqueta });
  }

  function renderLetanias() {
    return `<div class="letanias">` + LETANIAS.map((grupo) => {
      if (!grupo.respuesta) {
        return `<ul class="pares">` + grupo.lineas.map(([v, r]) =>
          `<li><span class="v">${esc(v)}</span><span class="r">${esc(r)}.</span></li>`).join("") + `</ul>`;
      }
      return `<div class="grupo"><p class="respuesta">Respondemos: <em>${esc(grupo.respuesta)}</em>.</p>
        <ul class="invocaciones">${grupo.lineas.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>`;
    }).join("") + `</div>`;
  }

  /* =========================================================
     Voz (lectura en voz alta con la voz del dispositivo)
     ========================================================= */
  // Idioma preferido para la voz: el del dispositivo si es español; si no, español latinoamericano
  const IDIOMA = /^es\b/i.test(navigator.language || "") ? navigator.language : "es-419";
  const region = (lang) => String(lang || "").split(/[-_]/)[1] || "";
  const voz = {
    disponible: "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    turno: 0,
    bloqueo: null,
    indice: 0, // índice en la cola del trozo que se está leyendo (para continuar tras una pausa)
    reproductor: null, // UN solo <audio> para todas las grabaciones (en iPhone solo suena sin toque nuevo el que ya sonó tras un toque)
    fallidos: new Map(), // grabación -> momento en que falló: durante un minuto se lee con la voz del teléfono
    vigia: null,
    enGrabacion: false, // el item en curso es una grabación
    precargados: new Map(),

    voces() {
      if (!this.disponible) return [];
      return speechSynthesis.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang));
    },

    elegida() {
      const vs = this.voces();
      return (
        vs.find((v) => v.name === config.voz) ||
        vs.find((v) => region(v.lang) === region(IDIOMA)) ||
        vs.find((v) => /es[-_](MX|US|419|VE|CO|AR|CL|PE)/i.test(v.lang)) ||
        vs[0] || null
      );
    },

    // Divide en frases: algunos navegadores cortan los textos largos.
    // (Sin «lookbehind» en la expresión: Safari anterior a 16.4 no lo entiende.)
    trozos(texto) {
      return texto
        .replace(/^[VR]\.\s*/gm, "")
        .replace(/[«»]/g, "")
        .replace(/([.;:!?])\s+/g, "$1\n")
        .split(/\n+/)
        .map((t) => t.trim())
        .filter(Boolean);
    },

    // segmentos: textos que se leen y números que son pausas en milisegundos.
    // Los textos con grabación (VOZ_NATURAL) suenan con la voz natural; el resto, con la del dispositivo.
    hablar(segmentos, alTerminar, desde, segundo) {
      this.parar();
      const mio = ++this.turno;
      this.indice = 0;
      // Se juntan frases hasta ~180 letras: menos cortes entre frases, que algunos equipos
      // Bluetooth aprovechan para «dormirse» y comerse el inicio de la siguiente.
      const cola = [];
      [].concat(segmentos).forEach((s) => {
        if (typeof s === "number") { cola.push(s); return; }
        const archivo = this.grabacion(s);
        if (archivo) { cola.push({ archivo, texto: s }); return; }
        let bloque = "";
        this.trozos(s).forEach((t) => {
          if (bloque && bloque.length + t.length > 180) { cola.push(bloque); bloque = ""; }
          bloque = bloque ? bloque + " " + t : t;
        });
        if (bloque) cola.push(bloque);
      });
      const vozElegida = this.elegida();
      let i = Math.min(Math.max(0, desde || 0), cola.length);
      let retomar = Number(segundo) > 0 ? Number(segundo) : 0; // solo afecta al primer item
      const siguienteTrozo = () => {
        if (mio !== this.turno) return;
        if (i >= cola.length) { this.enGrabacion = false; if (alTerminar) alTerminar(); return; }
        this.indice = i;
        const item = cola[i++];
        const desdeSegundo = retomar;
        retomar = 0;
        this.enGrabacion = false;
        if (typeof item === "number") { setTimeout(siguienteTrozo, item); return; }
        if (typeof item === "string") {
          if (!this.disponible) { siguienteTrozo(); return; }
          const u = new SpeechSynthesisUtterance(item);
          if (vozElegida) u.voice = vozElegida;
          u.lang = vozElegida ? vozElegida.lang : IDIOMA;
          u.rate = Number(config.velocidad) || 1;
          u.onend = () => setTimeout(siguienteTrozo, 180);
          u.onerror = () => { if (mio === this.turno) setTimeout(siguienteTrozo, 180); };
          speechSynthesis.speak(u);
          return;
        }
        // Grabación de voz natural
        if (!this.reproductor) {
          this.reproductor = new Audio();
          this.reproductor.preload = "auto";
          this.reproductor.setAttribute("playsinline", "");
        }
        const r = this.reproductor;
        this.enGrabacion = true;
        if (r.getAttribute("src") !== item.archivo) r.src = item.archivo;
        r.playbackRate = Number(config.velocidad) || 1;
        r.preservesPitch = true;
        if ("webkitPreservesPitch" in r) r.webkitPreservesPitch = true;
        if ("mozPreservesPitch" in r) r.mozPreservesPitch = true;
        const colocar = () => { try { r.currentTime = desdeSegundo > 0 ? Math.max(0, desdeSegundo - 1) : 0; } catch (e) { /* aún sin metadatos */ } };
        if (desdeSegundo > 0 && r.readyState < 1) r.addEventListener("loadedmetadata", colocar, { once: true });
        else colocar();
        let fallo = false;
        const fallar = () => {
          if (fallo || mio !== this.turno) return;
          fallo = true;
          clearInterval(this.vigia);
          r.pause(); // si terminara de cargar más tarde, no sonaría encima de la otra voz
          this.fallidos.set(item.archivo, Date.now());
          this.precargados.delete(item.archivo);
          this.enGrabacion = false;
          multimedia.grabacion(false);
          // Esa frase la lee la voz del teléfono
          cola.splice(i - 1, 1, ...(this.disponible ? this.trozos(item.texto) : []));
          i -= 1;
          siguienteTrozo();
        };
        r.onended = () => {
          if (mio !== this.turno) return;
          clearInterval(this.vigia);
          multimedia.grabacion(false);
          setTimeout(siguienteTrozo, 180);
        };
        r.onerror = fallar;
        multimedia.grabacion(true);
        const p = r.play();
        if (p && p.catch) p.catch(fallar);
        this.vigilar(r, mio, fallar);
      };
      siguienteTrozo();
    },

    // Con mala señal un audio puede quedarse cargando sin dar error: si pasan unos 10 segundos
    // sin avanzar, esa frase la lee la voz del teléfono. (Si lo pausó una llamada, se espera.)
    vigilar(r, mio, alAtascarse) {
      clearInterval(this.vigia);
      let antes = -1, quieto = 0;
      this.vigia = setInterval(() => {
        if (mio !== this.turno) { clearInterval(this.vigia); return; }
        quieto = !r.paused && r.currentTime === antes ? quieto + 1 : 0;
        antes = r.currentTime;
        if (quieto >= 2) alAtascarse();
      }, 3000);
    },

    // Tras una llamada u otra app que cortó el audio: sigue la grabación donde quedó
    reanudar() {
      if (!this.enGrabacion || !this.reproductor || !this.reproductor.paused) return;
      const p = this.reproductor.play();
      if (p && p.catch) p.catch(() => {});
    },

    // Archivo grabado para un texto (búsqueda exacta), o null si no hay o acaba de fallar
    grabacion(texto) {
      if (typeof VOZ_NATURAL === "undefined") return null;
      const archivo = VOZ_NATURAL[texto];
      return archivo && Date.now() - (this.fallidos.get(archivo) || 0) > 60000 ? archivo : null;
    },

    // Segundo de la grabación en curso (0 si lo que suena es la voz del dispositivo)
    segundo() {
      return this.enGrabacion && this.reproductor ? this.reproductor.currentTime : 0;
    },

    // Descarga por adelantado las grabaciones de los siguientes pasos: sin silencio entre ellos
    precargar(segmentos) {
      [].concat(segmentos).forEach((s) => {
        const archivo = typeof s === "string" ? this.grabacion(s) : null;
        // (la que ya está cargando el reproductor no se pide dos veces)
        if (!archivo || this.precargados.has(archivo) || (this.reproductor && this.reproductor.getAttribute("src") === archivo)) return;
        const a = new Audio();
        a.preload = "auto";
        a.src = archivo;
        this.precargados.set(archivo, a);
        if (this.precargados.size > 6) this.precargados.delete(this.precargados.keys().next().value);
      });
    },

    parar() {
      this.turno++;
      clearInterval(this.vigia);
      if (this.disponible) speechSynthesis.cancel();
      if (this.reproductor) this.reproductor.pause();
      this.enGrabacion = false;
      multimedia.grabacion(false);
    },

    async mantenerPantalla(activo) {
      try {
        if (activo && "wakeLock" in navigator && !this.bloqueo) {
          this.bloqueo = await navigator.wakeLock.request("screen");
          this.bloqueo.addEventListener("release", () => (this.bloqueo = null));
        } else if (!activo && this.bloqueo) {
          await this.bloqueo.release();
          this.bloqueo = null;
        }
      } catch (e) { /* el navegador no lo permite */ }
    },
  };

  function textoHablado(p) {
    if (p.tipo === "intro") {
      // La intención escrita no se lee: se ve en pantalla y se guarda un silencio final
      return [`${nombreRosario(config.misterios)}. Pongámonos en presencia de Dios, Padre, Hijo y Espíritu Santo.`,
        "De la mano de María, Madre de Dios y Madre nuestra, guardemos unos segundos de silencio para disponer el corazón y ofrecer este Santo Rosario por nuestras intenciones.",
        8000];
    }
    if (p.tipo === "misterio") {
      const mis = MISTERIOS[p.grupo].lista[p.misterio];
      // El anuncio va en su propio segmento para que coincida con la grabación
      const anuncio = `${nombreMisterio(p.misterio, p.grupo)}: ${mis.titulo}. Fruto del misterio: ${mis.fruto}.`;
      if (!config.meditaciones) return [anuncio];
      const lectura = `Lectura bíblica: ${citaHablada(mis.cita.ref)}. ${mis.cita.texto || mis.sintesis} Meditación.`;
      // Un silencio breve entre párrafo y párrafo, para contemplar
      return [anuncio, lectura].concat(meditacionDe(mis).reduce((seg, parrafo, i) => seg.concat(i ? [1500, parrafo] : [parrafo]), []));
    }
    if (p.tipo === "letanias") return trozosLetanias();
    if (p.tipo === "fin") return ["Bendito sea Dios. Has terminado el Santo Rosario. A Jesús por María."];
    const seg = p.nota ? [p.nota + "."] : [];
    seg.push(textoPaso(p));
    return seg;
  }

  /* Sesión multimedia: mientras la voz está activa se reproduce un audio en silencio.
     Así el teléfono trata la app como una app de audio (igual que la música):
     mantiene abierto el canal Bluetooth del carro, muestra la oración en la pantalla
     del carro y en la pantalla bloqueada, y los botones «siguiente / anterior» del
     volante avanzan o retroceden en el rosario. */
  const multimedia = {
    audio: null,
    controles: false,
    enGrabacion: false,

    // Mientras suena una grabación el bucle de silencio se pausa (en iPhone dos audios a la vez
    // se interrumpen); entre grabaciones vuelve a sonar para no perder el Bluetooth.
    grabacion(activa) {
      this.enGrabacion = activa;
      if (activa) {
        if (this.audio) this.audio.pause();
        if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
      } else if (config.audio) this.asegurar();
    },

    activar() {
      if (!this.audio) {
        this.audio = new Audio("audio/silencio.wav");
        this.audio.loop = true;
        this.audio.preload = "auto";
        this.audio.setAttribute("playsinline", "");
      }
      const p = this.audio.play();
      if (p && p.catch) p.catch(() => {});
      this.registrarControles();
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    },

    desactivar() {
      if (this.audio) this.audio.pause();
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    },

    // Si el sistema pausó el audio (llamada, otra app), se retoma al leer el siguiente paso
    asegurar() {
      if (this.audio && this.audio.paused && !this.enGrabacion) this.activar();
    },

    mostrar(titulo, subtitulo) {
      if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: titulo,
          artist: subtitulo,
          album: "Santo Rosario · Jesús por María",
          artwork: [
            { src: "img/icono-192.png", sizes: "192x192", type: "image/png" },
            { src: "img/icono-512.png", sizes: "512x512", type: "image/png" },
          ],
        });
      } catch (e) { /* sin metadatos */ }
    },

    registrarControles() {
      if (this.controles || !("mediaSession" in navigator)) return;
      this.controles = true;
      const accion = (nombre, fn) => { try { navigator.mediaSession.setActionHandler(nombre, fn); } catch (e) { /* no admitida */ } };
      accion("nexttrack", () => { if (!$("#rezo").hidden) siguiente(); });
      accion("previoustrack", () => { if (!$("#rezo").hidden) anterior(); });
      accion("play", () => { if (config.audio) voz.reanudar(); else alternarVoz(); });
      accion("pause", () => { if (config.audio) alternarVoz(); });
      accion("stop", () => { if (config.audio) alternarVoz(); });
    },
  };

  // Dónde se pausó la voz ({ paso, indice }), para continuar desde la misma frase
  let vozPausada = null;
  let pasoEnVoz = null; // paso que la voz está leyendo (o leyó por última vez)

  function leerPasoEnVoz(desde, segundo) {
    if (!config.audio || $("#rezo").hidden) return;
    const pasoLeido = actual;
    const p = pasos[actual];
    pasoEnVoz = p;
    multimedia.asegurar();
    multimedia.mostrar(
      p.oracion ? ORACIONES[p.oracion].titulo : $("#contenido h2") ? $("#contenido h2").textContent : "Santo Rosario",
      etiquetaPaso(p) || nombreRosario(config.misterios)
    );
    voz.hablar(textoHablado(pasos[actual]), () => {
      if (config.autoAvance && puedoMover() && actual === pasoLeido && actual < pasos.length - 1) {
        setTimeout(() => { if (config.audio && puedoMover() && actual === pasoLeido) ir(actual + 1); }, 900);
      }
    }, desde, segundo);
    // Las grabaciones de este paso y del siguiente se descargan ya
    voz.precargar(textoHablado(pasos[actual]).concat(pasos[actual + 1] ? textoHablado(pasos[actual + 1]) : []));
  }

  // Iconos del botón de voz (el texto se oculta en el teléfono)
  const ICONOS_VOZ = {
    escuchar: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="ondas" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    pausar: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
    continuar: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  };

  function pintarBotonVoz() {
    const b = $("#btnVoz");
    if (!voz.disponible && typeof VOZ_NATURAL === "undefined") { b.hidden = true; return; }
    const enPausa = !config.audio && !!vozPausada && vozPausada.paso === (pasos && pasos[actual]);
    const estado = config.audio ? "pausar" : enPausa ? "continuar" : "escuchar";
    const etiqueta = { pausar: "Pausar", continuar: "Continuar", escuchar: "Escuchar" }[estado];
    const aria = {
      pausar: "Pausar la voz",
      continuar: "Continuar la lectura donde se pausó",
      escuchar: "Escuchar en voz alta",
    }[estado];
    b.setAttribute("aria-pressed", config.audio ? "true" : "false");
    b.setAttribute("aria-label", aria);
    b.querySelector("svg").innerHTML = ICONOS_VOZ[estado];
    b.querySelector("span").textContent = etiqueta;
    b.classList.toggle("activo", !!config.audio);
  }

  function alternarVoz() {
    config.audio = !config.audio;
    guardarConfig();
    voz.mantenerPantalla(config.audio);
    if (config.audio) {
      // Si se pausó en este mismo paso, sigue desde la frase en que se quedó
      const mismo = vozPausada && vozPausada.paso === pasos[actual];
      const desde = mismo ? vozPausada.indice : 0;
      const segundo = mismo ? vozPausada.segundo : 0;
      vozPausada = null;
      multimedia.activar();
      leerPasoEnVoz(desde, segundo);
    } else {
      const enRezo = !$("#rezo").hidden;
      vozPausada = enRezo && pasoEnVoz === pasos[actual] ? { paso: pasos[actual], indice: voz.indice, segundo: voz.segundo() } : null;
      voz.parar();
      multimedia.desactivar();
    }
    pintarBotonVoz();
  }

  // Prueba para el carro: primero un sonido normal (como la música) y luego la voz.
  // Si se oye la campana pero no la voz, el problema es la voz del navegador, no el Bluetooth.
  function probarSonido() {
    leerFormulario();
    const estado = $("#estadoPrueba");
    estado.textContent = "Sonando la campana…";
    const campana = new Audio("audio/campana.wav");
    const despues = () => {
      estado.textContent = "Ahora la voz…";
      voz.hablar("Esta es la voz del Santo Rosario. Dios te salve, María, llena eres de gracia.", () => {
        estado.textContent = "¿Oíste la campana y la voz? Si solo oíste la campana, la voz de este navegador no sale por el carro.";
      });
    };
    campana.addEventListener("ended", despues, { once: true });
    const p = campana.play();
    if (p && p.catch) p.catch(() => { estado.textContent = "El navegador no dejó sonar la campana."; despues(); });
  }

  /* =========================================================
     Pantalla: tamaño de letra y modo noche
     ========================================================= */
  function aplicarPantalla() {
    const raiz = document.documentElement;
    raiz.style.setProperty("--letra", String(config.letra));
    raiz.dataset.tema = config.noche ? "noche" : "claro";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", config.noche ? "#1d2233" : "#fbf8f1");
    const nombre = (LETRAS.find((l) => l.valor === config.letra) || LETRAS[0]).nombre;
    const bl = $("#btnLetra");
    bl.setAttribute("aria-label", `Tamaño de letra: ${nombre}. Cambiar`);
    bl.title = `Letra: ${nombre}`;
    const bt = $("#btnTema");
    bt.setAttribute("aria-pressed", config.noche ? "true" : "false");
    bt.setAttribute("aria-label", config.noche ? "Volver al modo claro" : "Activar el modo noche");
    bt.title = config.noche ? "Modo claro" : "Modo noche";
  }

  function cambiarLetra() {
    const i = LETRAS.findIndex((l) => l.valor === config.letra);
    config.letra = LETRAS[(i + 1) % LETRAS.length].valor;
    guardarConfig();
    aplicarPantalla();
    const sel = $("#letraSel");
    if (sel) sel.value = String(config.letra);
    avisar(`Letra: ${LETRAS.find((l) => l.valor === config.letra).nombre}`);
  }

  function alternarTema() {
    config.noche = !config.noche;
    guardarConfig();
    aplicarPantalla();
    const c = document.querySelector("input[name=noche]");
    if (c) c.checked = config.noche;
  }

  // En una sala se guardan las preferencias propias, no las oraciones que eligió el anfitrión
  function guardarConfig() {
    store.set("rosario.config", enSala() && sala.propia ? Object.assign({}, config, sala.propia) : config);
  }

  /* =========================================================
     Compartir y avisos
     ========================================================= */
  let temporizadorAviso = null;
  function avisar(texto, accion) {
    const a = $("#aviso");
    a.textContent = "";
    a.appendChild(document.createTextNode(texto));
    if (accion) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "aviso-accion";
      b.textContent = accion.texto;
      b.addEventListener("click", accion.alPulsar);
      a.appendChild(b);
    }
    a.hidden = false;
    clearTimeout(temporizadorAviso);
    // Al irse un aviso breve vuelve el de «versión nueva», si estaba pendiente
    if (!accion) temporizadorAviso = setTimeout(() => { a.hidden = true; ofrecerVersion(); }, Math.max(2600, texto.length * 60));
  }

  // La versión nueva se ofrece solo en la pantalla de inicio, para no interrumpir la oración
  let versionLista = null;
  function ofrecerVersion() {
    if (!versionLista || $("#inicio").hidden) return;
    avisar("Hay una versión nueva de la app.", { texto: "Actualizar", alPulsar: () => versionLista.postMessage("activar") });
  }

  async function compartir() {
    const url = location.origin + location.pathname;
    const datos = {
      title: "Santo Rosario · Jesús por María",
      text: "Reza el Santo Rosario con meditaciones y citas bíblicas. Gratis para todos.",
      url,
    };
    try {
      if (navigator.share) { await navigator.share(datos); return; }
      await navigator.clipboard.writeText(url);
      avisar("Enlace copiado. Ya puedes pegarlo en WhatsApp o donde quieras.");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      avisar(`Copia este enlace: ${url}`);
    }
  }

  /* =========================================================
     Navegación
     ========================================================= */
  function ir(i) {
    actual = Math.max(0, Math.min(pasos.length - 1, i));
    renderPaso();
    if (enSala() && sala.datos.estado === "rezando") enviarPaso();
  }
  const siguiente = () => {
    if (!puedoMover()) { avisarGuia(); return; }
    if (actual === pasos.length - 1) {
      if (enSala()) salirDeSala(false);
      else volverAInicio(true);
      return;
    }
    ir(actual + 1);
  };
  const anterior = () => {
    if (!puedoMover()) { avisarGuia(); return; }
    ir(actual - 1);
  };

  function irACuenta(id) {
    if (!puedoMover()) { avisarGuia(); return; }
    const indices = [];
    pasos.forEach((p, i) => { if (p.cuenta === id) indices.push(i); });
    if (!indices.length) return;
    let destino = indices[0];
    if (id === "medalla") {
      // La medalla lleva a la conclusión del Rosario (Salve, Letanías…)
      const conclusion = indices.find((i) => pasos[i].fase === "Conclusión");
      if (conclusion !== undefined) destino = conclusion;
    } else {
      // En el Rosario completo, ir a la cuenta dentro de la vuelta que se está rezando
      const mismaVuelta = indices.find((i) => pasos[i].vuelta === pasos[actual].vuelta);
      if (mismaVuelta !== undefined) destino = mismaVuelta;
    }
    ir(destino);
  }

  function comenzar(progreso) {
    if (progreso) {
      // Se reconstruye con las mismas opciones con que se empezó
      Object.assign(config, progreso.cfg, { letra: config.letra, noche: config.noche, audio: config.audio });
    } else {
      leerFormulario();
    }
    guardarConfig();
    pasos = construirPasos(config);
    actual = progreso ? Math.min(progreso.actual, pasos.length - 1) : 0;
    abrirRezo();
  }

  function abrirRezo() {
    $("#tituloRezo").textContent = nombreRosario(config.misterios);
    document.body.dataset.misterio = config.misterios === "completo" ? "gozosos" : config.misterios;
    mostrar("rezo");
    // Una entrada en el historial: el botón «atrás» del teléfono vuelve al inicio en vez de cerrar la app
    if (!enSala() && !enHistorial()) try { history.pushState({ rezo: true }, ""); } catch (e) { /* nada */ }
    // Pide ya las obras de los misterios de este rosario: así el cambio del centro es inmediato
    // y el service worker las guarda para poder rezarlos después sin conexión.
    new Set(pasos.map(imagenDelPaso)).forEach((src) => { new Image().src = src; });
    pintarBotonVoz();
    pintarBanda();
    voz.mantenerPantalla(config.audio);
    if (config.audio) multimedia.activar(); // dentro del toque del usuario, como exigen los teléfonos
    renderPaso();
    const foco = puedoMover() ? $("#btnSiguiente") : $("#btnSalir");
    foco.focus({ preventScroll: true });
  }

  const enHistorial = () => !!(history.state && history.state.rezo);

  // terminado: el Rosario se acabó y ya no hay nada que continuar
  function volverAInicio(terminado) {
    voz.parar();
    multimedia.desactivar();
    voz.mantenerPantalla(false);
    if (terminado) store.del("rosario.progreso");
    mostrar("inicio");
    ponerAlDia();
    renderInicio();
    ofrecerVersion();
    if (enHistorial()) history.back(); // quita la entrada que puso abrirRezo()
  }

  function mostrar(pantalla) {
    document.querySelectorAll(".pantalla").forEach((s) => (s.hidden = s.id !== pantalla));
    if ($("#aviso .aviso-accion")) $("#aviso").hidden = true;
    window.scrollTo(0, 0);
  }

  /* =========================================================
     Instalar como app en el teléfono
     Ningún navegador deja que una página se instale sola: siempre lo confirma la persona.
     Android ofrece un botón directo; en iPhone hay que hacerlo desde el menú Compartir.
     ========================================================= */
  const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="Compartir"><path d="M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const instalar = {
    evento: null, // aviso del navegador (Chrome, Edge, Samsung…): se puede instalar y aún no lo está
    DESCANSO: 30 * 24 * 60 * 60 * 1000, // tras «Ahora no», no se vuelve a ofrecer en un mes

    get instalada() {
      return navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui"].some((m) => matchMedia(`(display-mode: ${m})`).matches);
    },
    // El iPad se presenta como un Mac, pero con pantalla táctil
    get iOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); },
    get android() { return /Android/i.test(navigator.userAgent); },
    // Navegador dentro de otra app (Instagram, Facebook…): desde ahí no se puede instalar
    get dentroDeOtraApp() {
      const ua = navigator.userAgent;
      return /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|; wv\)/.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua));
    },

    preparar() {
      if (this.instalada) return;
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault(); // se ofrece con nuestro botón, no con la barra del navegador
        this.evento = e;
        $("#btnInstalar").hidden = false;
        if (this.android) this.ofrecer();
      });
      window.addEventListener("appinstalled", () => {
        this.evento = null;
        this.cerrar();
        $("#btnInstalar").hidden = true;
        avisar("Listo. Busca «Santo Rosario» entre tus aplicaciones.");
      });
      $("#btnInstalar").addEventListener("click", () => this.pedir());
      $("#btnInstalarYa").addEventListener("click", () => this.pedir());
      $("#btnInstalarNo").addEventListener("click", () => this.descansar());
      if (this.iOS || this.android) $("#btnInstalar").hidden = false;
      // En Android se espera el aviso del navegador: si no llega, puede que ya esté instalada
      if (this.iOS || (this.android && (this.dentroDeOtraApp || /Firefox/.test(navigator.userAgent)))) setTimeout(() => this.ofrecer(), 1200);
    },

    ofrecer() {
      if (this.instalada || Date.now() - (Number(store.get("rosario.instalar")) || 0) < this.DESCANSO) return;
      this.mostrar();
    },

    mostrar() {
      $("#instalar").hidden = false;
      document.body.classList.add("con-instalar");
    },

    cerrar() {
      $("#instalar").hidden = true;
      $("#instalarPasos").hidden = true;
      $("#btnInstalarYa").hidden = false;
      document.body.classList.remove("con-instalar");
    },

    descansar() {
      store.set("rosario.instalar", Date.now());
      this.cerrar();
    },

    async pedir() {
      if (this.evento) {
        const e = this.evento;
        this.evento = null; // el navegador solo deja usarlo una vez
        try {
          await e.prompt();
          if ((await e.userChoice).outcome === "accepted") this.cerrar(); else this.descansar();
          return;
        } catch (err) { /* se explica cómo hacerlo a mano */ }
      } else if (typeof navigator.install === "function" && !this.dentroDeOtraApp) {
        try { await navigator.install(); this.cerrar(); return; } catch (err) {
          if (err && err.name === "AbortError") { this.descansar(); return; }
        }
      }
      this.explicar();
    },

    pasos() {
      if (this.dentroDeOtraApp) {
        const nav = this.iOS ? "Safari" : "Chrome";
        return [`Toca el menú de esta ventana (<b>⋯</b> o <b>⋮</b>) y elige <b>Abrir en ${nav}</b> o <b>Abrir en el navegador</b>.`,
          "Cuando la página se abra allí, toca otra vez <b>Instalar</b>."];
      }
      if (this.iOS && /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent)) {
        return [`Toca <b>Compartir</b> ${ICONO_COMPARTIR}, junto a la dirección o en el menú del navegador.`,
          "Baja por la lista y toca <b>Agregar a la pantalla principal</b> o <b>Agregar a Inicio</b>.",
          "Toca <b>Agregar</b>."];
      }
      if (this.iOS) {
        return [`Toca <b>Compartir</b> ${ICONO_COMPARTIR}. Si no lo ves, toca primero <b>⋯</b>, junto a la dirección.`,
          "Baja por la lista y toca <b>Agregar a Inicio</b> (o <b>Añadir a pantalla de inicio</b>).",
          "Si aparece <b>Abrir como app web</b>, déjalo activado. Toca <b>Agregar</b>."];
      }
      return ["Abre el menú del navegador (<b>⋮</b> o <b>☰</b>).",
        "Toca <b>Instalar</b> o <b>Agregar a la pantalla de inicio</b>. En Chrome está en <b>Instalar y crear acceso directo</b>.",
        "Confirma con <b>Instalar</b> o <b>Agregar</b>."];
    },

    explicar() {
      const p = $("#instalarPasos");
      p.innerHTML = `<ol>${this.pasos().map((t) => `<li>${t}</li>`).join("")}</ol>
        <button class="btn suave mini" type="button" id="btnInstalarListo">Entendido</button>`;
      $("#btnInstalarListo").addEventListener("click", () => this.descansar());
      $("#btnInstalarYa").hidden = true;
      p.hidden = false;
      this.mostrar();
      p.focus({ preventScroll: true });
    },
  };

  /* =========================================================
     Guardar todo para rezar sin conexión (en el carro, de viaje…)
     Basta con pedir cada archivo: el service worker lo guarda.
     ========================================================= */
  const sinConexion = {
    guardando: false,
    puede: "caches" in window && "serviceWorker" in navigator,

    archivos() {
      const voces = typeof VOZ_NATURAL === "undefined" ? [] : Object.values(VOZ_NATURAL);
      return [...new Set(voces.concat(Object.values(IMAGENES_MISTERIOS).flat(), Object.values(VIRGENES).map((v) => v.img)))];
    },

    async faltan() {
      const lista = await Promise.all(this.archivos().map(async (a) => ((await caches.match(a)) ? null : a)));
      return lista.filter(Boolean);
    },

    pintar(texto, boton) {
      const p = $("#estadoSinConexion"), b = $("#btnSinConexion");
      if (p) p.textContent = texto;
      if (b) { b.hidden = !boton; b.textContent = boton || ""; }
    },

    async revisar() {
      if (this.guardando) return;
      try {
        const completo = !(await this.faltan()).length;
        if (this.guardando) return;
        if (completo) this.pintar("Listo: la voz natural y las imágenes están guardadas en este dispositivo.", "");
        else this.pintar("Guarda en este dispositivo la voz natural y todas las imágenes (unos 8 MB) para rezar sin internet.", "Guardar para rezar sin conexión");
      } catch (e) { this.pintar("Este navegador no permite guardar archivos.", ""); }
    },

    async guardar() {
      if (this.guardando) return;
      this.guardando = true;
      let hechos = 0, fallos = 0;
      try {
        this.pintar("Preparando…", "");
        await navigator.serviceWorker.ready;
        const cola = await this.faltan(), total = cola.length;
        const trabajar = async () => {
          for (let a = cola.shift(); a; a = cola.shift()) {
            try { const r = await fetch(a); if (!r.ok) throw new Error(a); await r.arrayBuffer(); } catch (e) { fallos++; }
            hechos++;
            this.pintar(`Guardando… ${hechos} de ${total}`, "");
          }
        };
        await Promise.all([1, 2, 3, 4].map(trabajar));
      } catch (e) { fallos++; }
      this.guardando = false;
      if (fallos) this.pintar("No se pudo guardar todo. Revisa tu conexión e inténtalo de nuevo.", "Guardar lo que falta");
      else await this.revisar();
    },
  };

  /* =========================================================
     Pantalla de inicio (opciones)
     ========================================================= */
  function tarjetaGrupo(clave, nombre, dias, lista) {
    return `
      <label class="mist-opcion" data-misterio="${clave}">
        <input type="radio" name="misterios" value="${clave}" ${config.misterios === clave ? "checked" : ""}>
        <span class="mist-cara">
          <span class="mist-nombre">${esc(nombre)}</span>
          <span class="mist-dias">${dias}</span>
          ${lista ? `<ol>${lista.map((x) => `<li>${esc(x.titulo)}</li>`).join("")}</ol>` : ""}
        </span>
      </label>`;
  }

  function renderInicio() {
    const delDia = MISTERIOS[misterioDelDia].nombre;
    $("#hoyTexto").innerHTML =
      `Hoy es <strong>${DIAS[hoy.getDay()]}</strong>: la Iglesia propone los <strong>${delDia}</strong>.`;
    $("#btnRapido").textContent = `Rezar ahora los ${delDia}`;

    $("#selectorMisterios").innerHTML =
      Object.entries(MISTERIOS).map(([clave, m]) =>
        tarjetaGrupo(clave, m.nombre, esc(m.dias) + (clave === misterioDelDia ? " · <em>hoy</em>" : ""), m.lista)
      ).join("") +
      tarjetaGrupo("completo", "Rosario completo", "Los 20 misterios, en cuatro vueltas", null);

    $("#opciones").innerHTML = OPCIONES.map((g) => `
      <fieldset class="grupo-op" ${g.id ? `id="${g.id}"` : ""} ${g.id === "grupoVoz" && !voz.disponible ? "hidden" : ""}>
        <legend>${g.grupo}</legend>
        ${g.items.map((o) => `
          <label class="interruptor">
            <input type="checkbox" name="${o.id}" ${config[o.id] ? "checked" : ""}>
            <span class="pista" aria-hidden="true"></span>
            <span>${o.label}</span>
          </label>`).join("")}
      </fieldset>`).join("");

    if (sinConexion.puede) {
      $("#grupoSinConexion").insertAdjacentHTML("beforeend", `
        <p class="estado-prueba" id="estadoSinConexion" aria-live="polite"></p>
        <button class="btn suave mini" type="button" id="btnSinConexion" hidden></button>`);
      $("#btnSinConexion").addEventListener("click", () => sinConexion.guardar());
      sinConexion.revisar();
    } else $("#grupoSinConexion").hidden = true;

    $("#grupoPantalla").insertAdjacentHTML("beforeend", `
      <label class="campo">Tamaño de letra
        <select id="letraSel">${LETRAS.map((l) => `<option value="${l.valor}">${l.nombre}</option>`).join("")}</select>
      </label>`);
    $("#letraSel").value = String(config.letra);
    $("#letraSel").addEventListener("change", (e) => {
      config.letra = Number(e.target.value);
      guardarConfig();
      aplicarPantalla();
    });
    // La meditación profunda solo tiene sentido con la meditación activada
    const conMeditacion = document.querySelector("input[name=meditaciones]");
    const enlazarProfunda = () => {
      const profunda = document.querySelector("input[name=profunda]");
      profunda.disabled = !conMeditacion.checked;
      profunda.closest(".interruptor").classList.toggle("apagado", !conMeditacion.checked);
    };
    conMeditacion.addEventListener("change", enlazarProfunda);
    enlazarProfunda();
    document.querySelector("input[name=noche]").addEventListener("change", (e) => {
      config.noche = e.target.checked;
      guardarConfig();
      aplicarPantalla();
    });

    if (voz.disponible) {
      $("#grupoVoz").insertAdjacentHTML("beforeend", `
        <label class="campo">Voz
          <select id="vozSel"></select>
        </label>
        <label class="campo">Velocidad
          <select id="velSel">
            <option value="0.8">Pausada</option>
            <option value="0.95">Normal</option>
            <option value="1.1">Ágil</option>
          </select>
        </label>
        <button class="btn suave mini" type="button" id="btnProbarVoz">Probar sonido (carro o auriculares)</button>
        <p class="estado-prueba" id="estadoPrueba" aria-live="polite">Suena una campana y después la voz.</p>`);
      $("#velSel").value = String(config.velocidad);
      const llenarVoces = () => {
        const vs = voz.voces();
        const elegida = voz.elegida();
        $("#vozSel").innerHTML = vs.length
          ? vs.map((v) => `<option value="${esc(v.name)}" ${elegida && v.name === elegida.name ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")
          : `<option value="">Voz del dispositivo</option>`;
      };
      llenarVoces();
      speechSynthesis.onvoiceschanged = () => { if ($("#vozSel")) llenarVoces(); };
      $("#btnProbarVoz").addEventListener("click", probarSonido);
    }

    $("#intencion").value = config.intencion || "";
    if (Salas.disponible) {
      notaCrearSala();
      if (!$("#nombreGrupo").value) $("#nombreGrupo").value = nombrePropio();
    }

    const prog = leerProgreso();
    const cont = $("#btnContinuar");
    if (prog) {
      cont.hidden = false;
      cont.textContent = `Continuar donde ibas: ${nombreRosario(prog.cfg.misterios)}` + (prog.etiqueta ? ` · ${prog.etiqueta}` : "");
      cont.onclick = () => comenzar(prog);
    } else {
      cont.hidden = true;
    }
  }

  function leerFormulario() {
    const sel = document.querySelector("input[name=misterios]:checked");
    if (sel && CLAVES_MISTERIOS.includes(sel.value)) config.misterios = sel.value;
    OPCIONES.forEach((g) => g.items.forEach((o) => {
      const c = document.querySelector(`input[name="${o.id}"]`);
      if (c) config[o.id] = c.checked;
    }));
    config.intencion = ($("#intencion").value || "").slice(0, 400);
    if ($("#vozSel")) config.voz = $("#vozSel").value;
    if ($("#velSel")) config.velocidad = Number($("#velSel").value) || PREDETERMINADA.velocidad;
  }

  /* =========================================================
     Rezar en grupo (salas)
     Quien crea la sala elige los misterios y las oraciones; quien guía
     avanza y las pantallas de todos lo siguen. La conexión está en js/salas.js.
     ========================================================= */
  const Salas = window.Salas || { disponible: false };

  // Opciones que fija el anfitrión: así todos rezan exactamente la misma secuencia
  const CLAVES_SALA = ["misterios", "apertura", "contricion", "credo", "meditaciones", "profunda", "fatima", "jaculatoria",
    "papa", "salve", "letanias"].concat(FINALES);

  const sala = {
    codigo: null,
    datos: null,      // copia limpia de la sala, ver limpiarSala()
    escucha: null,
    dentro: false,    // ya entró (como anfitrión o participante)
    propia: null,     // opciones propias, para devolverlas al salir
    conexion: "conectada",
    ultimoEnvio: 0,
    pendiente: null,
    enviando: false,
    opcionesGuia: "",
    reanotado: 0,
  };

  const enSala = () => !!(sala.codigo && sala.dentro && sala.datos);
  const soyAnfitrion = () => enSala() && sala.datos.anfitrion === Salas.uid();
  const soyGuia = () => soyAnfitrion() || (enSala() && sala.datos.guia === Salas.uid());
  const puedoMover = () => !enSala() || soyGuia();

  const sesionSala = {
    get() { try { return sessionStorage.getItem("rosario.salaUnida"); } catch (e) { return null; } },
    set(c) {
      try { if (c) sessionStorage.setItem("rosario.salaUnida", c); else sessionStorage.removeItem("rosario.salaUnida"); } catch (e) { /* nada */ }
    },
  };

  const formatoCodigo = (c) => c.slice(0, 3) + " " + c.slice(3);
  const enlaceSala = (c) => location.origin + location.pathname + "?sala=" + c;

  function nombrePropio() {
    const n = store.get("rosario.nombre");
    return typeof n === "string" ? n.slice(0, 30) : "";
  }

  function leerNombre(input) {
    const n = input.value.replace(/\s+/g, " ").trim().slice(0, 30);
    if (n) store.set("rosario.nombre", n);
    return n;
  }

  function cfgDeSala(c) {
    const limpia = sanear(c);
    return Object.fromEntries(CLAVES_SALA.map((k) => [k, limpia[k]]));
  }

  // Todo lo que llega de la red se trata como dato no confiable
  function limpiarSala(d) {
    if (!d || typeof d !== "object") return null;
    const texto = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
    const personas = [];
    if (d.participantes && typeof d.participantes === "object") {
      Object.keys(d.participantes).forEach((uid) => {
        const p = d.participantes[uid];
        if (uid !== d.anfitrion && p && typeof p === "object") {
          personas.push({ uid, nombre: texto(p.nombre, 30).trim() || "Alguien", entro: Number(p.entro) || 0 });
        }
      });
    }
    personas.sort((a, b) => a.entro - b.entro);
    let cfg = {};
    try { cfg = JSON.parse(d.cfg); } catch (e) { /* opciones por defecto */ }
    return {
      anfitrion: texto(d.anfitrion, 128),
      nombre: texto(d.nombre, 30).trim() || "Anfitrión",
      estado: ["espera", "rezando", "terminada"].includes(d.estado) ? d.estado : "espera",
      cfg: cfgDeSala(cfg),
      intencion: texto(d.intencion, 400),
      paso: Number.isInteger(d.paso) && d.paso >= 0 ? d.paso : 0,
      guia: texto(d.guia, 128),
      personas,
    };
  }

  function nombreDe(uid) {
    const d = sala.datos;
    if (!d) return "";
    if (uid === Salas.uid()) return "tú";
    if (uid === d.anfitrion) return d.nombre;
    const p = d.personas.find((x) => x.uid === uid);
    return p ? p.nombre : d.nombre;
  }

  function mensajeError(e) {
    if (e && e.tipo === "red") return "No hay conexión. Revisa tu internet e inténtalo de nuevo.";
    if (e && e.tipo === "config") return "Las salas no están disponibles en este momento.";
    return "No se pudo completar. Inténtalo de nuevo.";
  }

  function avisarGuia() {
    avisar(`Avanza quien guía: ${nombreDe(sala.datos.guia)}.`);
  }

  async function crearSala() {
    const boton = $("#btnCrearSala");
    const nombre = leerNombre($("#nombreGrupo")) || "Anfitrión";
    leerFormulario();
    guardarConfig();
    boton.disabled = true;
    boton.textContent = "Creando la sala…";
    try {
      const codigo = await Salas.crear({ nombre, cfg: cfgDeSala(config), intencion: config.intencion.trim() });
      await abrirSala(codigo);
    } catch (e) {
      avisar(mensajeError(e));
    } finally {
      boton.disabled = false;
      boton.textContent = "Crear sala";
    }
  }

  async function abrirSala(codigo) {
    const yaEstaba = sesionSala.get() === codigo; // se recargó la página dentro de la sala
    dejarSala();
    sala.codigo = codigo;
    sala.propia = Object.fromEntries(CLAVES_SALA.concat("intencion").map((k) => [k, config[k]]));
    try { history.replaceState(null, "", "?sala=" + codigo); } catch (e) { /* nada */ }
    mostrar("sala");
    $("#salaAnfitrion").textContent = "";
    $("#salaMisterios").textContent = "Abriendo la sala…";
    $("#salaIntencion").hidden = true;
    $("#formEntrar").hidden = true;
    $("#btnComenzarSala").hidden = true;
    $("#salaPersonas").textContent = "";
    $("#salaCuantos").textContent = "";
    $("#salaEstado").textContent = "";
    $("#salaQR").innerHTML = QR.svg(enlaceSala(codigo), "Código QR para entrar a la sala");
    $("#salaCodigo").textContent = formatoCodigo(codigo);
    try {
      await Salas.conectar(codigo);
      const d = limpiarSala(await Salas.leer(codigo));
      if (sala.codigo !== codigo) return;
      if (!d || d.estado === "terminada") {
        Salas.olvidar(codigo);
        $("#salaMisterios").textContent = "Esta sala ya no existe";
        $("#salaEstado").textContent = "Puede que haya terminado o que el código no sea correcto. Las salas duran como máximo un día.";
        return;
      }
      sala.datos = d;
      const uid = Salas.uid();
      sala.dentro = d.anfitrion === uid || d.personas.some((p) => p.uid === uid);
      // Al recargar la página se vuelve a entrar solo
      if (!sala.dentro && yaEstaba && nombrePropio()) {
        await Salas.entrar(codigo, nombrePropio());
        sala.dentro = true;
      }
      if (sala.dentro) sesionSala.set(codigo);
      sala.escucha = Salas.escuchar(codigo, alCambiarSala, alEstadoSala);
      if (sala.dentro && d.estado === "rezando") entrarAlRezo();
      else pintarSala();
    } catch (e) {
      if (sala.codigo === codigo) $("#salaEstado").textContent = mensajeError(e);
    }
  }

  // Cierra la escucha y devuelve las opciones propias (sin tocar la pantalla)
  function dejarSala() {
    if (sala.escucha) sala.escucha.cerrar();
    if (sala.propia) Object.assign(config, sala.propia);
    Object.assign(sala, { codigo: null, datos: null, escucha: null, dentro: false, propia: null, conexion: "conectada", pendiente: null, enviando: false, opcionesGuia: "", reanotado: 0 });
    sesionSala.set(null);
    try { if (location.search) history.replaceState(null, "", location.pathname); } catch (e) { /* nada */ }
    $("#bandaSala").hidden = true;
    pintarControles();
  }

  async function salirDeSala(preguntar) {
    if (!sala.codigo) return;
    const codigo = sala.codigo;
    const anfitrion = soyAnfitrion();
    const dentro = sala.dentro;
    if (anfitrion && preguntar && !window.confirm("¿Cerrar la sala para todos? Los demás volverán al inicio.")) return;
    dejarSala();
    volverAInicio(false);
    try {
      if (anfitrion) await Salas.cerrar(codigo);
      else if (dentro) await Salas.salir(codigo);
    } catch (e) { /* si no hay conexión, la sala caduca sola en un día */ }
  }

  function salaTerminada() {
    const eraAnfitrion = soyAnfitrion();
    Salas.olvidar(sala.codigo);
    dejarSala();
    volverAInicio(false);
    if (!eraAnfitrion) avisar("La sala terminó. ¡Que Dios te bendiga!");
  }

  function alCambiarSala(bruto) {
    if (!sala.codigo) return;
    const d = limpiarSala(bruto);
    if (!d || d.estado === "terminada") {
      if (sala.datos) salaTerminada();
      return;
    }
    sala.datos = d;
    if (!sala.dentro) { pintarSala(); return; }
    // Si se borró de la lista sin querer (por ejemplo, al cerrar otra pestaña), se vuelve a anotar
    const uid = Salas.uid();
    if (d.anfitrion !== uid && !d.personas.some((p) => p.uid === uid) && Date.now() - sala.reanotado > 10000) {
      sala.reanotado = Date.now();
      Salas.entrar(sala.codigo, nombrePropio() || "Alguien").catch(() => {});
    }
    if (d.estado !== "rezando") { pintarSala(); return; }
    if ($("#rezo").hidden) { entrarAlRezo(); return; }
    // Quien acaba de avanzar ignora el eco de sus propios pasos
    const eco = soyGuia() && (sala.enviando || Date.now() - sala.ultimoEnvio < 2500);
    if (d.paso !== actual && !eco) {
      actual = Math.min(d.paso, pasos.length - 1);
      renderPaso();
    }
    pintarBanda();
  }

  function alEstadoSala(estado) {
    sala.conexion = estado;
    if (!sala.codigo) return;
    if (!$("#rezo").hidden) pintarBanda();
    else if (sala.datos) pintarSala();
  }

  function entrarAlRezo() {
    const d = sala.datos;
    Object.assign(config, d.cfg, { intencion: d.intencion });
    pasos = construirPasos(config);
    actual = Math.min(d.paso, pasos.length - 1);
    abrirRezo();
  }

  // Envía el paso actual; si se avanza muy rápido, solo viaja el último
  function enviarPaso() {
    sala.ultimoEnvio = Date.now();
    sala.pendiente = actual;
    if (sala.enviando) return;
    sala.enviando = true;
    const codigo = sala.codigo;
    const enviar = () => {
      const p = sala.pendiente;
      Salas.moverA(codigo, p)
        .catch((e) => { if (sala.codigo === codigo) avisar(e.tipo === "permiso" ? "Ya no guías la sala." : "Sin conexión: los demás no ven este cambio."); })
        .finally(() => {
          sala.ultimoEnvio = Date.now();
          if (sala.codigo === codigo && sala.pendiente !== p) enviar();
          else sala.enviando = false;
        });
    };
    enviar();
  }

  function pintarSala() {
    const d = sala.datos;
    if (!d || $("#sala").hidden) return;
    const anfitrion = d.anfitrion === Salas.uid();
    $("#salaAnfitrion").textContent = anfitrion ? "Tu sala de oración" : `${d.nombre} te invita a rezar`;
    $("#salaMisterios").textContent = nombreRosario(d.cfg.misterios);
    const caja = $("#salaIntencion");
    caja.hidden = !d.intencion.trim();
    caja.querySelector("p").textContent = d.intencion;

    const form = $("#formEntrar");
    if (form.hidden && !sala.dentro) $("#nombreEntrar").value = nombrePropio();
    form.hidden = sala.dentro;
    $("#btnComenzarSala").hidden = !anfitrion;

    let estado;
    if (sala.conexion === "reconectando") estado = "Reconectando…";
    else if (!sala.dentro) estado = d.estado === "rezando" ? "Ya empezaron a rezar: entra para unirte." : "Escribe tu nombre para entrar.";
    else if (anfitrion) estado = d.personas.length ? "Cuando estén todos, pulsa «Comenzar»." : "Comparte el código QR o la invitación para que entren los demás.";
    else estado = `Esperando a que ${d.nombre} comience…`;
    $("#salaEstado").textContent = estado;

    const lista = $("#salaPersonas");
    lista.textContent = "";
    const fila = (nombre, rol) => {
      const li = document.createElement("li");
      const n = document.createElement("span");
      n.textContent = nombre;
      li.appendChild(n);
      if (rol) {
        const r = document.createElement("span");
        r.className = "rol";
        r.textContent = rol;
        li.appendChild(r);
      }
      lista.appendChild(li);
    };
    fila(d.nombre, anfitrion ? "anfitrión · tú" : "anfitrión");
    d.personas.forEach((p) => fila(p.nombre, p.uid === Salas.uid() ? "tú" : ""));
    $("#salaCuantos").textContent = `(${d.personas.length + 1})`;
  }

  function pintarControles() {
    const mueve = puedoMover();
    $("#btnAnterior").hidden = !mueve;
    $("#btnSiguiente").hidden = !mueve;
    $("#sigueGuia").hidden = mueve;
    const s = $("#btnSalir");
    s.textContent = enSala() ? "‹ Salir" : "‹ Inicio";
    s.setAttribute("aria-label", !enSala() ? "Volver al inicio (se guarda por dónde vas)"
      : soyAnfitrion() ? "Cerrar la sala para todos" : "Salir de la sala");
  }

  function pintarBanda() {
    pintarControles();
    const banda = $("#bandaSala");
    banda.hidden = !enSala();
    if (!enSala()) return;
    const d = sala.datos;
    const total = d.personas.length + 1;
    const guia = nombreDe(d.guia);
    banda.classList.toggle("sin-conexion", sala.conexion === "reconectando");
    $("#bandaTexto").textContent =
      (sala.conexion === "reconectando" ? "Reconectando… · " : "") +
      `Sala ${formatoCodigo(sala.codigo)} · ${total} ${total === 1 ? "persona" : "personas"}` +
      (soyAnfitrion() ? "" : ` · Guía: ${guia}`);
    $("#sigueGuia").textContent = `Guía: ${guia}. Tu pantalla avanza sola.`;

    const etiqueta = $("#bandaGuia");
    etiqueta.hidden = !soyAnfitrion();
    if (!soyAnfitrion()) return;
    // El anfitrión puede pasar la guía a otra persona (por ejemplo, un misterio cada uno)
    const opciones = [{ uid: d.anfitrion, nombre: `${d.nombre} (tú)` }].concat(d.personas);
    const clave = opciones.map((o) => o.uid + ":" + o.nombre).join("|");
    const sel = $("#selGuia");
    if (clave !== sala.opcionesGuia) {
      sala.opcionesGuia = clave;
      sel.textContent = "";
      opciones.forEach((o) => {
        const op = document.createElement("option");
        op.value = o.uid;
        op.textContent = o.nombre;
        sel.appendChild(op);
      });
    }
    sel.value = opciones.some((o) => o.uid === d.guia) ? d.guia : d.anfitrion;
  }

  async function cambiarGuia() {
    if (!soyAnfitrion()) return;
    const uid = $("#selGuia").value;
    try {
      await Salas.actualizar(sala.codigo, { guia: uid });
      avisar(uid === Salas.uid() ? "Ahora guías tú." : `Ahora guía ${nombreDe(uid)}.`);
    } catch (e) {
      avisar(mensajeError(e));
      pintarBanda();
    }
  }

  async function entrarEnSala(e) {
    e.preventDefault();
    const nombre = leerNombre($("#nombreEntrar"));
    if (!nombre || !sala.codigo) { $("#nombreEntrar").focus(); return; }
    // Dentro del toque: así el teléfono deja sonar la voz después
    if (config.audio) {
      multimedia.activar();
      voz.hablar("Entraste en la sala.");
    }
    try {
      await Salas.entrar(sala.codigo, nombre);
      sala.dentro = true;
      sesionSala.set(sala.codigo);
      if (sala.datos.estado === "rezando") entrarAlRezo();
      else pintarSala();
    } catch (err) {
      $("#salaEstado").textContent = err.tipo === "permiso" ? "Esta sala ya no admite personas." : mensajeError(err);
    }
  }

  async function comenzarSala() {
    if (!soyAnfitrion()) return;
    sala.datos.estado = "rezando";
    sala.datos.paso = 0;
    entrarAlRezo(); // en el mismo toque, para que el teléfono deje sonar la voz
    sala.ultimoEnvio = Date.now();
    try {
      await Salas.comenzar(sala.codigo);
    } catch (e) {
      avisar("No se pudo avisar a los demás. Revisa tu conexión.");
    }
  }

  async function invitar() {
    if (!sala.codigo) return;
    const url = enlaceSala(sala.codigo);
    const texto = `Te invito a rezar el Santo Rosario en grupo. Entra con este enlace o con el código ${formatoCodigo(sala.codigo)}:`;
    try {
      if (navigator.share) { await navigator.share({ title: "Santo Rosario en grupo", text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      avisar("Invitación copiada. Ya puedes pegarla en WhatsApp.");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      avisar(`Comparte este enlace: ${url}`);
    }
  }

  function notaCrearSala() {
    const sel = document.querySelector("input[name=misterios]:checked");
    const clave = sel && CLAVES_MISTERIOS.includes(sel.value) ? sel.value : config.misterios;
    $("#notaCrear").textContent = clave === "completo"
      ? "Se rezará el Rosario completo con las oraciones elegidas arriba."
      : `Se rezarán los ${nombreRosario(clave)} con las oraciones elegidas arriba.`;
  }

  function prepararSalas() {
    const pedido = new URLSearchParams(location.search).get("sala");
    if (!Salas.disponible) {
      if (pedido) {
        try { history.replaceState(null, "", location.pathname); } catch (e) { /* nada */ }
        avisar("Las salas para rezar en grupo todavía no están disponibles.");
      }
      return;
    }
    $("#tarjetaGrupo").hidden = false;
    $("#btnGrupo").hidden = false;
    $("#btnGrupo").addEventListener("click", () => {
      $("#tarjetaGrupo").scrollIntoView({ behavior: "smooth", block: "start" });
      $("#nombreGrupo").focus({ preventScroll: true });
    });
    $("#btnCrearSala").addEventListener("click", crearSala);
    $("#selectorMisterios").addEventListener("change", notaCrearSala);
    $("#formCodigo").addEventListener("submit", (e) => {
      e.preventDefault();
      const c = Salas.normalizar($("#codigoGrupo").value);
      if (!c) { avisar("El código tiene 6 letras y números, por ejemplo K7M Q2P."); return; }
      leerNombre($("#nombreGrupo"));
      abrirSala(c);
    });
    $("#formEntrar").addEventListener("submit", entrarEnSala);
    $("#btnComenzarSala").addEventListener("click", comenzarSala);
    $("#btnInvitar").addEventListener("click", invitar);
    $("#selGuia").addEventListener("change", cambiarGuia);
    $("#btnSalirSala").addEventListener("click", () => {
      if (sala.dentro) salirDeSala(true);
      else { dejarSala(); volverAInicio(false); }
    });
    // Al cerrar la pestaña, el participante sale de la lista
    window.addEventListener("pagehide", () => {
      if (enSala() && !soyAnfitrion()) Salas.salirAlCerrar(sala.codigo);
    });
    // Al volver a la página desde el historial, la conexión en vivo se abre de nuevo
    window.addEventListener("pageshow", (e) => {
      if (!e.persisted || !sala.codigo || !sala.escucha) return;
      sala.escucha.cerrar();
      sala.reanotado = 0;
      sala.escucha = Salas.escuchar(sala.codigo, alCambiarSala, alEstadoSala);
    });

    const codigo = Salas.normalizar(pedido);
    if (codigo) {
      abrirSala(codigo);
      return;
    }
    if (pedido) {
      try { history.replaceState(null, "", location.pathname); } catch (e) { /* nada */ }
    }
    // Más tarde y sin estorbar: borra las salas propias de ayer que nadie cerró
    setTimeout(() => { if (!sala.codigo) Salas.limpiarViejas(); }, 5000);
  }

  /* =========================================================
     Actualizaciones (service worker)
     ========================================================= */
  function registrarServiceWorker() {
    if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || location.hostname === "localhost")) return;
    navigator.serviceWorker.register("sw.js").then((reg) => {
      const lista = (sw) => {
        if (!sw || !navigator.serviceWorker.controller) return;
        versionLista = sw;
        ofrecerVersion();
      };
      lista(reg.waiting); // quedó descargada en una visita anterior
      reg.addEventListener("updatefound", () => {
        const nuevo = reg.installing;
        if (nuevo) nuevo.addEventListener("statechange", () => { if (nuevo.state === "installed") lista(nuevo); });
      });
      // Instalada en el teléfono, la app puede pasar días sin recargarse: se busca al volver a ella
      let revisado = Date.now();
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible" || Date.now() - revisado < 60 * 60 * 1000) return;
        revisado = Date.now();
        reg.update().catch(() => {});
      });
    }).catch(() => {});
    // Recarga solo al cambiar de versión, no la primera vez que se instala
    let habiaVersion = !!navigator.serviceWorker.controller;
    let recargando = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!habiaVersion) { habiaVersion = true; return; }
      if (recargando) return;
      recargando = true;
      location.reload();
    });
  }

  /* =========================================================
     Arranque
     ========================================================= */
  // Imagen y advocación de la Virgen en la portada (sin src en el HTML para no bajar dos imágenes)
  function pintarVirgenInicio() {
    const img = $("#heroVirgen"), nombre = $("#heroAdvocacion"), mes = $("#heroMes");
    if (img) { img.src = VIRGEN.img; img.alt = VIRGEN.nombre; }
    if (nombre) nombre.textContent = VIRGEN.nombre;
    if (mes) { mes.textContent = VIRGEN.nota; mes.hidden = !VIRGEN.nota; }
  }

  function iniciar() {
    pintarVirgenInicio();
    // Primero los eventos: si algo falla después, los botones siguen funcionando
    $("#formInicio").addEventListener("submit", (e) => { e.preventDefault(); comenzar(null); });
    $("#btnRapido").addEventListener("click", () => {
      const radio = document.querySelector(`input[name=misterios][value="${misterioDelDia}"]`);
      if (radio) radio.checked = true;
      comenzar(null);
    });
    $("#btnSiguiente").addEventListener("click", siguiente);
    $("#btnAnterior").addEventListener("click", anterior);
    $("#btnSalir").addEventListener("click", () => (enSala() ? salirDeSala(true) : volverAInicio(false)));
    $("#btnVoz").addEventListener("click", alternarVoz);
    $("#btnLetra").addEventListener("click", cambiarLetra);
    $("#btnTema").addEventListener("click", alternarTema);
    $("#btnCompartir").addEventListener("click", compartir);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (config.audio && !$("#rezo").hidden) voz.mantenerPantalla(true);
      // En la portada, si ya es otro día, se renueva sin perder lo escrito ni lo elegido
      if (!$("#inicio").hidden && new Date().toDateString() !== hoy.toDateString()) {
        leerFormulario();
        ponerAlDia();
        renderInicio();
      }
    });
    window.addEventListener("popstate", () => {
      if (!$("#rezo").hidden && !enSala() && !enHistorial()) volverAInicio(actual === pasos.length - 1);
    });
    // Si se recargó la página rezando, esa entrada del historial ya no corresponde a la pantalla
    if (enHistorial()) try { history.replaceState(null, ""); } catch (e) { /* nada */ }

    document.addEventListener("keydown", (e) => {
      if ($("#rezo").hidden || e.altKey || e.ctrlKey || e.metaKey) return; // Alt + ← es «atrás» del navegador
      const tag = (e.target.tagName || "").toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return;
      // Las flechas ↑ ↓ quedan libres para bajar por el texto. Al empezar, el foco está en «Siguiente»:
      // ahí la barra espaciadora ya pulsa el botón y no debe avanzar dos veces.
      const enBoton = ["summary", "button", "a"].includes(tag);
      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !enBoton)) { e.preventDefault(); siguiente(); }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); anterior(); }
    });

    // Deslizar en móviles
    let x0 = null, y0 = null;
    const zona = $("#panel");
    zona.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    zona.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? siguiente : anterior)();
      x0 = null;
    });

    aplicarPantalla();
    dibujarRosario($("#rosario"));
    try {
      renderInicio();
    } catch (e) {
      // Datos guardados irrecuperables: se empieza de cero
      store.del("rosario.config");
      store.del("rosario.progreso");
      Object.assign(config, PREDETERMINADA);
      renderInicio();
    }
    instalar.preparar();
    prepararSalas();
    registrarServiceWorker();
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
