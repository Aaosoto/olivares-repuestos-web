# Olivares Repuestos

Sitio web de Olivares Repuestos, especialistas en electromecánica en Coquimbo y La Serena.

Es un sitio estático (HTML, CSS y JavaScript), sin dependencias ni compilación.

## Ver en tu computador

```bash
python3 -m http.server 4173
```

Luego abre http://localhost:4173.

## Qué editar

| Cambio | Archivo |
| --- | --- |
| Número de WhatsApp que recibe cotizaciones | `app.js`, constante `WHATSAPP` |
| Repuestos del catálogo | `app.js`, constante `CATS` |
| Teléfonos, correos, horarios y direcciones | `index.html`, sección `sucursales` y bloque `application/ld+json` |
| Horario de la barra superior | `index.html`, bloque `top` |
| Colores | `styles.css`, variables de `:root` |
| Imágenes | carpeta `img/` |
| Tutor para técnicos | carpeta `tutor-electromecanico/`, ver su `LEEME.md` |

## Publicar

Sube `index.html`, `styles.css`, `app.js`, `img/` y `tutor-electromecanico/` a la raíz del hosting. También funciona en GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
