# Currículum web

Web estática, sin dependencias ni compilación. Abre `index.html` en el navegador.

- `index.html` (español) y `en.html` (inglés): el contenido, una `<section class="view">` por pestaña. Cada cambio hay que hacerlo en los dos archivos. `data-alt` indica la pestaña equivalente en el otro idioma.
- `styles.css`: diseño, modo oscuro y versión para imprimir (la portada, en una página A4). Los colores están en `:root`.
- `main.js`: pestañas y diagrama del pipeline.
- `assets/`: foto, icono, vídeos, imágenes de proyectos y fuentes IBM Plex (licencia OFL).

Para publicarla en GitHub Pages: sube la carpeta a un repositorio y activa Pages en Settings > Pages, rama `main`, carpeta raíz.
