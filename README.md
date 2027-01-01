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
| Productos del catálogo | `productos.js` (se genera, no editar a mano). Filtros: carpeta `catalogo/` |
| Teléfonos, correos, horarios y direcciones | `index.html`, sección `sucursales` y bloque `application/ld+json` |
| Horario de la barra superior | `index.html`, bloque `top` |
| Colores | `styles.css`, variables de `:root` |
| Imágenes | carpeta `img/` |
| Tutor para técnicos | carpeta `tutor-electromecanico/`, ver su `LEEME.md` |

## Publicar

Cloudflare publica solo cada cambio de la rama conectada. La reserva de hora necesita el Worker de `worker/`.
