# Santo Rosario · Jesús por María

Rosario interactivo, gratuito y de acceso universal: **https://sneakclpc.github.io/santo-rosario-virgen-maria/**

Sitio estático (HTML, CSS y JavaScript, sin dependencias) publicado con GitHub Pages.

- **Rosario gráfico:** cada cuenta, la Medalla Milagrosa y el crucifijo son botones. La cuenta rosa marca dónde vas.
- **Misterios del día** propuestos automáticamente (lunes y sábado Gozosos; martes y viernes Dolorosos; miércoles y domingo Gloriosos; jueves Luminosos), con la opción de elegir otros o el **Rosario completo** (20 misterios).
- **Cada misterio** trae su cita bíblica con enlace a la Biblia de Navarra, una síntesis del pasaje, el fruto del misterio y una meditación, breve (un párrafo) o **profunda** (tres párrafos: contemplar la escena, el sentido del misterio y su aplicación a la vida).
- **Oraciones opcionales:** Señor ábreme los labios, Acto de contrición, Credo, Oración de Fátima, jaculatoria, intenciones del Papa, Salve, Letanías Lauretanas, Bajo tu amparo, Consagración «Oh Señora mía», Acordaos, Bendita sea tu pureza, San Miguel y la oración final.
- **Lectura en voz alta** con la voz del dispositivo, avance automático y pantalla siempre encendida.
  - Las oraciones, los anuncios de los misterios, el inicio, el final y las Letanías suenan con voz natural grabada («Marisol», ElevenLabs a través de Higgsfield, modelo text2speech_v2): 56 audios MP3 mono de 64 kbps en `audio/voz/` (6,8 MB), que se descargan al rezar (no se guardan al instalar).
  - Las lecturas bíblicas, las meditaciones y cualquier texto sin grabar se leen con la voz del dispositivo.
  - La app busca cada frase por su texto exacto (`js/voz-natural.js`, generado con `node tools/voz-natural.js manifiesto`). Si se cambia un texto en `js/data.js`, esa frase vuelve a la voz del dispositivo hasta grabarla de nuevo. `node tools/voz-natural.js lista` genera `tools/voz-natural-lista.json` con cada texto y su costo.
  - Si un audio no carga (sin conexión), esa frase se lee con la voz del dispositivo.
- **Rezar en grupo:** quien crea la sala comparte un código QR; los demás esperan hasta que empiece y luego todos ven la misma oración y la misma cuenta. El anfitrión puede pasar la guía a otra persona.
- **Imagen de la Virgen según la fecha:** en las fiestas marianas la advocación del día, en los meses marianos la del mes y, el resto del año, la Milagrosa, con una nota de la fecha. Son obras reales de dominio público (no dibujos inventados); para añadir otra, agrega su entrada en `VIRGENES` y `CALENDARIO` (js/app.js) y la imagen en img/. Para probar: `?fecha=12-08` o `?mes=5`.
- **Tamaño de letra** ajustable, **modo noche**, botón **Compartir**, uso con teclado (← →) y funcionamiento **sin conexión**.

## Probar en tu computadora

```bash
python -m http.server 8765
```

Luego abre http://localhost:8765

## Publicar cambios

Cada `git push` a la rama `main` actualiza la página en uno o dos minutos. Cuando cambies archivos, sube también la versión de `CACHE` en [sw.js](sw.js): así los teléfonos ven el aviso «Hay una versión nueva».

## Seguridad y privacidad

- Sin cuentas, cookies ni rastreo. La intención y las preferencias se guardan solo en el navegador de cada persona.
- La página declara una política de seguridad de contenido (CSP) que solo permite cargar archivos del propio sitio y, para las salas, conectarse a Firebase.
- **Salas en grupo:** usan Firebase (Google) con una identidad anónima por pestaña, sin correo ni contraseña. Cada sala guarda solo el nombre que escribe cada persona, los misterios elegidos, la intención del anfitrión y el paso actual. Las reglas de [firebase/reglas.json](firebase/reglas.json) hacen que solo quien tiene el código pueda verla, que solo el anfitrión y quien guía muevan el rosario, y que nadie pueda escribir el nombre de otro. La sala se borra cuando el anfitrión la cierra; si nadie la cierra, deja de poder abrirse a las 24 horas y se borra la próxima vez que el anfitrión abre la app.
- **Estadísticas sin nombres:** la app suma, por día, cuántas salas se crean (`salas`), cuántas personas entran contando al anfitrión (`personas`) y cuántos rosarios en grupo se empiezan (`rezados`). No guarda nombres ni identidades; nadie puede leerlas desde la app, solo el dueño del proyecto en la consola de Firebase (**Realtime Database → Datos → estadisticas**).
- Las fuentes tipográficas están alojadas en el proyecto: ninguna visita se envía a terceros.

## Activar las salas en grupo

1. En un proyecto de Firebase, activa **Authentication → Anónimo** y crea una **Realtime Database**.
2. Pega el contenido de [firebase/reglas.json](firebase/reglas.json) en **Realtime Database → Reglas** y publica.
3. Escribe `apiKey` y `databaseURL` en [js/salas-config.js](js/salas-config.js) y añade el dominio de la base de datos a `connect-src` en la CSP de [index.html](index.html).

Mientras `CONFIG_SALAS` sea `null`, la app funciona igual pero sin el apartado «Rezar en grupo».

## Fuentes

- Oraciones y nombres de los misterios: Compendio del Catecismo de la Iglesia Católica, Apéndice (vatican.va).
- Letanías Lauretanas y modo de rezar: página «El Santo Rosario» de vatican.va.
- Misterios Luminosos y días: *Rosarium Virginis Mariae* (san Juan Pablo II, 2002).
- Citas bíblicas: Sagrada Biblia de la Universidad de Navarra. Cada misterio enlaza al capítulo completo en la edición en línea de EWTN.
- «Oh Señora mía»: versión de los Marianos de la Inmaculada Concepción (amm.org). «Bendita sea tu pureza»: versión de es.catholic.net. «Acordaos»: texto tradicional atribuido a san Bernardo.
- Las síntesis, meditaciones y frutos de los misterios son textos propios, de tradición piadosa.

El texto de la Biblia de Navarra tiene derechos de autor (EUNSA), así que la app muestra la referencia, una síntesis propia y el enlace. Si obtienes permiso de la editorial, pega el texto literal en el campo `texto` de cada `cita` en [js/data.js](js/data.js) y la app lo mostrará en lugar de la síntesis.

## Imágenes

- Estampa «La Médaille Miraculeuse» (París, s. XIX), Museo MAS de Amberes, dominio público (CC0), vía [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Devotieprent_van_de_Mariaverschijning_aan_de_heilige_Catharina_Labour%C3%A9,_asset_j2gUPbEVOUc7W6dRpimjnimd.tif).
- Imagen original de Nuestra Señora de Guadalupe (tilma, 1531), Basílica de Guadalupe, dominio público, vía [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1531_Nuestra_Se%C3%B1ora_de_Guadalupe_anagoria.jpg).

Fiestas marianas (todas de dominio público, vía Wikimedia Commons; recortadas en óvalo de 400×600 px):

| Fecha | Advocación | Obra |
|---|---|---|
| 1 ene | Santa María, Madre de Dios | [Sassoferrato, «La Virgen y el Niño» (1660-1685)](https://commons.wikimedia.org/wiki/File:The_Virgin_and_Child_Embracing,_1660-85,_Sassoferrato.jpg) |
| 11 feb | Nuestra Señora de Lourdes | [Estampa «Notre-Dame de Lourdes» (1873), Biblioteca Nacional de Francia](https://commons.wikimedia.org/wiki/File:Notre-Dame_de_Lourdes_-_apparition_de_la_Tr%C3%A8s-Sainte_Vierge_%C3%A0_Bernadette_Soubirous,_petite_berg%C3%A8re_de_Bartr%C3%A8s_pr%C3%A8s_de_Lourdes,_dans_la_grotte_de_Massabielle,_le_11_f%C3%A9vrier_1858_-_estampe_-_btv1b69384988.jpg) |
| 25 mar | Anunciación del Señor | [El Greco, «La Anunciación» (1597-1600), Museo del Prado](https://commons.wikimedia.org/wiki/File:El_Greco_-_The_Annunciation_(Anunciacion)_Prado_1597-1600.jpg) |
| Mayo y 8 dic | Mes de María; Inmaculada Concepción | [Murillo, «Inmaculada de los Venerables» (h. 1678), Museo del Prado](https://commons.wikimedia.org/wiki/File:Inmaculada_de_los_Venerables_o_de_Soult.jpg) |
| 31 may | Visitación | [Mariotto Albertinelli, «La Visitación» (1503)](https://commons.wikimedia.org/wiki/File:Mariotto_Albertinelli_-_Visitation_-_WGA0129.jpg) |
| 16 jul | Nuestra Señora del Carmen | [Escuela cuzqueña, «Virgen del Carmen» (h. 1650)](https://commons.wikimedia.org/wiki/File:Virgen_del_Carmen_Cuzque%C3%B1a.jpg) |
| 15 ago | Asunción | [El Greco, «La Asunción de la Virgen» (1577-1579)](https://commons.wikimedia.org/wiki/File:Domenikos_Theotok%C3%B3poulos,_called_El_Greco_-_The_Assumption_of_the_Virgin_-_Google_Art_Project.jpg) |
| 22 ago | Santa María Reina | [Velázquez, «La Coronación de la Virgen» (1635-1636), Museo del Prado](https://commons.wikimedia.org/wiki/File:Diego_Vel%C3%A1zquez_-_Coronation_of_the_Virgin_-_Prado.jpg) |
| 15 sep | Nuestra Señora de los Dolores | [Tiziano, «Mater Dolorosa» (1554), Museo del Prado](https://commons.wikimedia.org/wiki/File:Mater_Dolorosa_by_Titian.jpg) |
| Octubre y 7 oct | Mes del Rosario; Nuestra Señora del Rosario | [Murillo, «La Virgen del Rosario» (h. 1650-1655), Museo del Prado](https://commons.wikimedia.org/wiki/File:Virgen_del_Rosario_(Murillo).jpg) |
| 12 oct | Nuestra Señora Aparecida | [Cromolitografía (h. 1919), Weiszflog Irmãos](https://commons.wikimedia.org/wiki/File:Cromolitogr%C3%A1fico_de_Nossa_Senhora_Aparecida,_aproximadamente_de_1919.png) |

Sin obra de dominio público adecuada (se muestra la imagen del mes o la Milagrosa): Fátima (la imagen está protegida hasta 2041), Luján, Caridad del Cobre, Coromoto, La Chinita, Altagracia y Chiquinquirá (la tela original está demasiado desteñida para verse en el óvalo).

## Licencia

Código bajo licencia MIT; textos propios e ilustraciones bajo CC BY-SA 4.0. Detalles en [LICENSE](LICENSE). Las fuentes de [fonts/](fonts/) usan la SIL Open Font License.

## Editar contenidos

Todo el contenido está en [js/data.js](js/data.js): oraciones, letanías, misterios, citas, frutos y meditaciones. Cada misterio tiene `meditacion` (la breve) y `profunda` (una lista de párrafos).
