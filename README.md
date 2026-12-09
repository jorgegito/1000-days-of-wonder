# 1000 Days of Wonder · sitio (versión 1)

Sitio estático para GitHub Pages. El contenido de las 66 tarjetas vive en archivos .md; el HTML no se edita para actualizarlas.

## Estructura
```
index.html            página principal (carta, misión y visión, membresías, contacto)
legal.html            términos de uso y aviso de privacidad (versión de prueba)
styles.css            estilos
app.js                lee el catálogo y los .md, dibuja las tarjetas
js/parser.js          lector de los .md
contenido/
  catalogo.json       acceso por tarjeta (libre | suscripcion | por_definir) y etiquetas de etapa
  etapa-01.md … etapa-11.md   las tarjetas, ES y EN en el mismo archivo
media/
  img/                portada.jpeg, maricarmen.jpeg
  video/              1.1.mp4, 1.2.mp4 …   (nombre = número de tarjeta)
  audio/              1.1.mp3, 1.2.mp3 …
.nojekyll
```

## Cómo actualizar una tarjeta (sin tocar el HTML)
1. Edita `contenido/etapa-NN.md` (en GitHub: abrir el archivo → lápiz → Commit).
2. O sube un archivo nuevo con **el mismo nombre** (`etapa-04.md`).
3. Espera 1 o 2 minutos y recarga la página (GitHub Pages guarda copias por unos minutos).

### Reglas del formato de cada etapa
- El archivo empieza con `<!-- lang:es -->` y, más abajo, `<!-- lang:en -->`. No borres esas dos líneas.
- Cada tarjeta empieza con `### Tarjeta 4.2 · Título` (en inglés `### Card 4.2 · Title`). El número identifica la tarjeta: no lo cambies.
- Dentro de cada tarjeta, estas etiquetas en negritas: **Rutina diaria**, **Duración**, **Qué hacer** (pasos numerados), **Tip opcional** (puede faltar) y **Por qué funciona**. En inglés: Daily routine, Duration, What to do, Optional Tip, Why it works.
- Cada etapa debe tener 6 tarjetas, en ES y en EN.

## Cómo cambiar qué es libre y qué es de suscripción
Abre `contenido/catalogo.json`.
- `acceso_defecto` aplica a las tarjetas 1 a 6 de cada etapa. Hoy: las tres primeras `libre`, las tres últimas `suscripcion`.
- Para una tarjeta concreta, agrega en `tarjetas`: `"4.4": { "acceso": "libre" }`. Valores: `libre`, `suscripcion`, `por_definir`.
- `adelanto` indica qué se muestra de las tarjetas bloqueadas (`duracion`, `rutina`). Quita `rutina` para mostrar solo título y duración.
- Los contadores del sitio (33 abiertas, 66 tarjetas, 11 etapas) se calculan solos.

## Cómo agregar video o audio
Sube `media/video/4.2.mp4` y/o `media/audio/4.2.mp3`. Al abrir la tarjeta 4.2 aparece el reproductor; si no existen, dice "próximamente". No hay que editar nada más.
- Los videos pesados: no los acumules en el repositorio (límite de archivo 100 MB y el repositorio debe ser ligero). Para muchos videos, usa un alojamiento externo.

## Probar en tu computadora
Los navegadores no leen los .md si abres `index.html` con doble clic. Opciones:
- VS Code con la extensión Live Server (botón "Go Live"), o
- en una terminal dentro de la carpeta: `python -m http.server 8000` y abrir http://localhost:8000

## Enlaces directos para compartir con los grupos de opinión
- `index.html?etapa=4` abre la etapa 4.
- `index.html?tarjeta=4.2` abre la tarjeta 4.2 desplegada.

## Importante
- **Este sitio es público.** Las tarjetas "de suscripción" solo están ocultas a la vista: sus textos están en `contenido/etapa-NN.md`, que cualquiera puede abrir. Sirve para pruebas; para cobrar se necesita acceso real.
- `index.html` y `legal.html` tienen `noindex` (los buscadores no los listan) mientras es versión de prueba. Quita esa línea al lanzar.
- Las tipografías vienen de Google Fonts.
