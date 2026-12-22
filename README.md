# Santo Rosario · Jesús por María

Rosario interactivo, gratuito y de acceso universal: **https://sneakclpc.github.io/santo-rosario-virgen-maria/**

Sitio estático (HTML, CSS y JavaScript, sin dependencias) publicado con GitHub Pages.

- **Rosario gráfico:** cada cuenta, la Medalla Milagrosa y el crucifijo son botones. La cuenta rosa marca dónde vas.
- **Misterios del día** propuestos automáticamente (lunes y sábado Gozosos; martes y viernes Dolorosos; miércoles y domingo Gloriosos; jueves Luminosos), con la opción de elegir otros o el **Rosario completo** (20 misterios).
- **Cada misterio** trae su cita bíblica con enlace a la Biblia de Navarra, una síntesis del pasaje, el fruto del misterio y una meditación, breve (un párrafo) o **profunda** (tres párrafos: contemplar la escena, el sentido del misterio y su aplicación a la vida).
- **Oraciones opcionales:** Señor ábreme los labios, Acto de contrición, Credo, Oración de Fátima, jaculatoria, intenciones del Papa, Salve, Letanías Lauretanas, Bajo tu amparo, Consagración «Oh Señora mía», Acordaos, Bendita sea tu pureza, San Miguel y la oración final.
- **Lectura en voz alta** con la voz del dispositivo, avance automático y pantalla siempre encendida.
  - Las oraciones, los anuncios de los misterios, el inicio, el final y las Letanías suenan con voz natural grabada («Marisol», ElevenLabs a través de Higgsfield, modelo text2speech_v2): 56 audios MP3 mono de 64 kbps en `audio/voz/` (6,8 MB). Se descargan al rezar y quedan guardados en el dispositivo.
  - Las lecturas bíblicas, las meditaciones y cualquier texto sin grabar se leen con la voz del dispositivo.
  - La app busca cada frase por su texto exacto (`js/voz-natural.js`, generado con `node tools/voz-natural.js manifiesto`). Si se cambia un texto en `js/data.js`, esa frase vuelve a la voz del dispositivo hasta grabarla de nuevo. `node tools/voz-natural.js lista` genera `tools/voz-natural-lista.json` con cada texto y su costo.
  - Si un audio no carga, o pasan unos 10 segundos sin avanzar por mala señal, esa frase se lee con la voz del dispositivo; al minuto se vuelve a intentar con la grabación.
- **Rezar en grupo:** quien crea la sala comparte un código QR; los demás esperan hasta que empiece y luego todos ven la misma oración y la misma cuenta. El anfitrión puede pasar la guía a otra persona.
- **Imagen de la Virgen según la fecha:** en las fiestas marianas la advocación del día, en los meses marianos la del mes y, el resto del año, la Milagrosa, con una nota de la fecha. Son obras reales de dominio público (no dibujos inventados); para añadir otra, agrega su entrada en `VIRGENES` y `CALENDARIO` (js/app.js) y la imagen en img/. Para probar: `?fecha=12-08` o `?mes=5`.
- **Tamaño de letra** ajustable, **modo noche**, botón **Compartir**, uso con teclado (← →) y botón «atrás» del teléfono.
- **Sin conexión:** la app se abre y se reza sin internet. En «Oraciones, voz, letra y otras opciones» → **Sin conexión**, un botón guarda de una vez la voz natural y todas las imágenes (unos 8 MB).

## Probar en tu computadora

```bash
python -m http.server 8765
```

Luego abre http://localhost:8765

## Instalar en el teléfono

Ningún navegador deja que una página se instale sola: la persona siempre lo confirma. La app lo ofrece con una barra en la portada y con el botón «Instalar como app» del pie:

- **Android** (Chrome, Edge, Samsung Internet): el botón abre directamente la ventana de instalación.
- **iPhone y iPad**: Apple no permite un botón directo, así que se muestran los pasos (Compartir → Agregar a Inicio).
- **Dentro de Instagram, Facebook…**: se indica cómo abrir la página en el navegador.

La barra no aparece mientras se reza ni en la app ya instalada. Si alguien la cierra, no vuelve a salir en 30 días. No cambies el `id` de `manifest.webmanifest`: identifica a la app ya instalada.

## Publicar cambios

Cada `git push` a la rama `main` actualiza la página en uno o dos minutos. Cuando cambies archivos, sube también la versión de `CACHE` en [sw.js](sw.js): así los teléfonos ven el aviso «Hay una versión nueva». Si vuelves a grabar un audio con el mismo nombre, sube además el número de `MEDIOS`, porque las grabaciones guardadas no se vuelven a pedir.

## Publicar en AWS Amplify

El mismo repositorio sirve para los dos sitios: GitHub Pages publica la carpeta tal como está y Amplify usa [amplify.jsonc](amplify.jsonc), que ejecuta `node tools/construir.js` y publica `dist/` (solo los archivos de la app; falla si falta alguno).

1. Entra en la [consola de Amplify](https://us-east-2.console.aws.amazon.com/amplifygen3/home) y elige **Deploy from GitHub**.
2. Al instalar Amplify en GitHub marca **Only select repositories** y elige solo este repositorio.
3. Rama `main`, **Root directory** `./`, y **Create and Deploy**. Los comandos de construcción salen de `amplify.jsonc`.
4. **Salas en grupo:** la clave de Firebase solo acepta los dominios autorizados. En Google Cloud → **APIs y servicios → Credenciales → la clave → Restricciones de sitios web**, añade la dirección nueva (`https://<nombre>.amplify.app/*`). Sin este paso todo funciona menos «Rezar en grupo».
5. Si la dirección nueva pasa a ser la principal, cámbiala en `canonical`, `og:url` y `og:image` de [index.html](index.html).

En un sitio estático Amplify no permite cabeceras propias; la política de seguridad (CSP) sigue funcionando porque va dentro de `index.html`.

## Seguridad y privacidad

- Sin cuentas, cookies ni rastreo. La intención y las preferencias se guardan solo en el navegador de cada persona.
- La página declara una política de seguridad de contenido (CSP) que solo permite cargar archivos del propio sitio y, para las salas, conectarse a Firebase.
- **Salas en grupo:** usan Firebase (Google) con una identidad anónima por pestaña, sin correo ni contraseña. Cada sala guarda solo el nombre que escribe cada persona, los misterios elegidos, la intención del anfitrión y el paso actual. Las reglas de [firebase/reglas.json](firebase/reglas.json) hacen que solo quien tiene el código pueda verla, que solo el anfitrión y quien guía muevan el rosario, y que nadie pueda escribir el nombre de otro. La sala se borra cuando el anfitrión la cierra; si nadie la cierra, deja de poder abrirse a las 24 horas y se borra la próxima vez que el anfitrión abre la app.
- **Estadísticas sin nombres:** la app suma, por día, cuántas salas se crean (`salas`), cuántas personas entran contando al anfitrión (`personas`) y cuántos rosarios en grupo se empiezan (`rezados`). No guarda nombres ni identidades; nadie puede leerlas desde la app, solo el dueño del proyecto en la consola de Firebase (**Realtime Database → Datos → estadisticas**).
- Las fuentes tipográficas están alojadas en el proyecto: ninguna visita se envía a terceros.

## Activar las salas en grupo

1. En un proyecto de Firebase, activa **Authentication → Anónimo** y crea una **Realtime Database**.
2. Pega el contenido de [firebase/reglas.json](firebase/reglas.json) en **Realtime Database → Reglas** y publica.
3. Limita la clave a tus dominios en Google Cloud (**Credenciales → Restricciones de sitios web**).
4. Escribe `apiKey` y `databaseURL` en [js/salas-config.js](js/salas-config.js) y añade el dominio de la base de datos a `connect-src` en la CSP de [index.html](index.html).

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

- Vista previa al compartir (`img/compartir.jpg`): la estampa de la Medalla Milagrosa con el título.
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

Misterios del Rosario (dominio público, vía Wikimedia Commons; en [img/misterios/](img/misterios/), mismo óvalo de 400×600 px). Cada una se ve en el centro del rosario durante su decena y en el anuncio del misterio; al empezar y al terminar vuelve la Virgen del día. La Anunciación, la Visitación, la Asunción y la Coronación de María usan las obras de sus fiestas. Se definen en `IMAGENES_MISTERIOS` (js/app.js).

| Misterios | Misterio | Obra |
|---|---|---|
| Gozosos | 3.º El Nacimiento | [El Greco, «La adoración de los pastores» (1612-1614), Museo del Prado](https://commons.wikimedia.org/wiki/File:La_adoraci%C3%B3n_de_los_pastores_(El_Greco).jpg) |
| Gozosos | 4.º La Presentación | [Maestro de la Adoración del Prado, «La Presentación en el templo» (h. 1470-1480), Museo del Prado](https://commons.wikimedia.org/wiki/File:Presentation_in_the_Temple_Prado_Master.jpg) |
| Gozosos | 5.º El Niño hallado en el templo | [Heinrich Hofmann, «Jesús entre los doctores» (1884)](https://commons.wikimedia.org/wiki/File:ChristInTheTemple.jpg) |
| Luminosos | 1.º El Bautismo | [Piero della Francesca, «El Bautismo de Cristo» (después de 1451), National Gallery de Londres](https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Battesimo_di_Cristo_(National_Gallery,_London).jpg) |
| Luminosos | 2.º Las bodas de Caná | [Juan de Flandes, «Las bodas de Caná» (h. 1500), Museo Metropolitano de Nueva York](https://commons.wikimedia.org/wiki/File:The_Marriage_Feast_at_Cana_MET_DT1459.jpg) |
| Luminosos | 3.º El anuncio del Reino | [Carl Bloch, «El Sermón de la montaña» (1877)](https://commons.wikimedia.org/wiki/File:Carl_Bloch_-_The_Sermon_on_the_Mount.jpg) |
| Luminosos | 4.º La Transfiguración | [Rafael, «La Transfiguración» (1516-1520), Pinacoteca Vaticana](https://commons.wikimedia.org/wiki/File:Transfiguration_Raphael.jpg) |
| Luminosos | 5.º La Eucaristía | [Juan de Juanes, «El Salvador con la Eucaristía» (s. XVI)](https://commons.wikimedia.org/wiki/File:Juan_de_Juanes_002.jpg) |
| Dolorosos | 1.º La oración en el huerto | [Carl Bloch, «Cristo en Getsemaní» (1873)](https://commons.wikimedia.org/wiki/File:Carl_Heinrich_Bloch_-_Gethsemane.jpg) |
| Dolorosos | 2.º La flagelación | [Caravaggio, «La flagelación de Cristo» (1607)](https://commons.wikimedia.org/wiki/File:Caravaggio_-_La_Flagellazione_di_Cristo.jpg) |
| Dolorosos | 3.º La coronación de espinas | [Tiziano, «La coronación de espinas» (1542-1543)](https://commons.wikimedia.org/wiki/File:Titian_-_Crowning_with_Thorns_-_WGA22806.jpg) |
| Dolorosos | 4.º Jesús con la cruz a cuestas | [El Greco, «Cristo con la cruz a cuestas» (1590-1595)](https://commons.wikimedia.org/wiki/File:El_Greco_-_Christ_Carrying_the_Cross_-_Google_Art_Project.jpg) |
| Dolorosos | 5.º La crucifixión | [Velázquez, «Cristo crucificado» (h. 1632), Museo del Prado](https://commons.wikimedia.org/wiki/File:Cristo_crucificado.jpg) |
| Gloriosos | 1.º La Resurrección | [Carl Bloch, «La Resurrección» (s. XIX)](https://commons.wikimedia.org/wiki/File:Carl_Heinrich_Bloch_-_The_Resurrection.jpg) |
| Gloriosos | 2.º La Ascensión | [Andrea Mantegna, «La Ascensión» (h. 1461), Galería Uffizi](https://commons.wikimedia.org/wiki/File:Andrea_Mantegna_012.jpg) |
| Gloriosos | 3.º Pentecostés | [El Greco, «Pentecostés» (h. 1600), Museo del Prado](https://commons.wikimedia.org/wiki/File:Pentecost%C3%A9s_(El_Greco,_c._1600)_Prado.jpg) |

## Licencia

Código bajo licencia MIT; textos propios e ilustraciones bajo CC BY-SA 4.0. Detalles en [LICENSE](LICENSE). Las fuentes de [fonts/](fonts/) usan la SIL Open Font License.

## Editar contenidos

Todo el contenido está en [js/data.js](js/data.js): oraciones, letanías, misterios, citas, frutos y meditaciones. Cada misterio tiene `meditacion` (la breve) y `profunda` (una lista de párrafos).
