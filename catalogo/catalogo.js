// Catálogo con los mismos filtros de Inventario en Mastersoft Web. Los productos vienen de productos.js.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
const codigo = s => String(s).toUpperCase().replace(/[^0-9A-ZÑ]/g, ''); // sin guiones, puntos ni espacios
// Otras formas de pedir el mismo repuesto.
const ALIAS = { 'Placa de diodos': 'rectificador diodo', Solenoide: 'automatico', 'Porta carbones': 'portacarbon escobillas', 'Regulador de voltaje': 'regulador', 'Motor de partida': 'arranque burro', 'Aceite y lubricante': 'aceite lubricante' };
const PAGINA = 40, CAMPOS = ['q', 'producto', 'marca', 'sistema', 'ci', 'cf'];

const TODOS = PRODUCTOS.map(p => {
  const nombre = [p.t, p.m].filter(Boolean).join(' '), texto = `${nombre} ${ALIAS[p.t] || ''} ${p.e || ''} ${p.f} ${p.c} ${p.d}`;
  return { ...p, nombre, etiqueta: `${nombre}, código ${p.c} (fábrica ${p.f})`, tipo: norm(`${nombre} ${ALIAS[p.t] || ''}`),
    todo: norm(texto), palabras: texto.split(/[^\p{L}\d]+/u).map(norm), cf: codigo(p.f), ci: codigo(p.c), cd: codigo(p.d) };
});
let hallados = [], visibles = PAGINA;

// Las palabras cortas ("h1", "kia") calzan solo al inicio de una palabra, para no aparecer dentro de un código.
// Primero lo que calza con el tipo de repuesto y luego las palabras exactas ("h1" antes que "h100").
function buscar(texto, lista) {
  const ws = norm(texto).split(' ').filter(Boolean).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
  if (!ws.length) return lista;
  const junto = codigo(texto); // "F 000 BL0 625" también encuentra F000BL0625
  const puntos = p => ws.reduce((n, w) => n + (p.tipo.includes(w) ? 10 : 0) + (p.palabras.includes(w) ? 1 : 0), 0);
  return lista.filter(p => ws.every(w => w.length > 3 ? p.todo.includes(w) : p.palabras.some(x => x.startsWith(w)))
      || (junto.length > 4 && /\d/.test(junto) && (p.cf.includes(junto) || p.ci.includes(junto) || p.cd.includes(junto))))
    .map(p => [puntos(p), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

const foto = (p, t) => p.i ? `<img src="../img/productos/${esc(p.i)}" alt="${t ? esc(`${p.nombre} ${p.f}`) : ''}" loading="lazy" width="480" height="480">` : '<span class="sinfoto">Foto a pedido</span>';
const precio = p => `<p class="precio"><b>${p.p ? '$' + p.p.toLocaleString('es-CL') : 'Consultar precio'}</b><small class="${p.s ? 'si' : ''}">${p.s ? 'Disponible' : 'Consultar stock'}</small></p>`;
const boton = p => `<button class="add" data-cotizar="${esc(p.c)}"></button>`;

function filtrar(mantener) {
  const v = Object.fromEntries(CAMPOS.map(k => [k, $(k).value.trim()])), cf = codigo(v.cf), ci = codigo(v.ci);
  hallados = buscar(v.q, TODOS.filter(p => (!v.producto || p.t === v.producto) && (!v.marca || p.m === v.marca) && (!v.sistema || p.e === v.sistema)
    && (!cf || p.cf.includes(cf)) && (!ci || p.ci.includes(ci)) && (!$('disp').checked || p.s)));
  if (!mantener) visibles = PAGINA;
  // La dirección guarda la búsqueda: se puede compartir y volver atrás sin perderla.
  const u = new URLSearchParams(CAMPOS.filter(k => v[k]).map(k => [k, v[k]])); if ($('disp').checked) u.set('disp', '1');
  history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
  const ocultos = CAMPOS.slice(1).filter(k => v[k]).length;
  $('mas').textContent = ocultos ? `Más filtros (${ocultos} en uso)` : 'Más filtros';
  $('limpiar').hidden = !u.size;
  dibujar();
}

function dibujar() {
  const n = hallados.length;
  $('cuenta').textContent = n ? `${n} ${n === 1 ? 'producto' : 'productos'}` : '';
  $('nada').hidden = n > 0;
  $('lista').innerHTML = hallados.slice(0, visibles).map(p => `<li>
    <div class="foto">${foto(p)}</div>
    <div class="datos"><h2><button class="abrir" data-ver="${esc(p.c)}">${esc(p.nombre)}</button></h2>
      <p class="ref">${esc(p.c)}<small>Fábrica: ${esc(p.f)}</small></p><p class="desc">${p.e ? `<b>${esc(p.e)}</b> · ` : ''}${esc(p.d)}</p></div>
    ${precio(p)}${boton(p)}</li>`).join('');
  $('vermas').hidden = n <= visibles;
  $('vermas').textContent = `Ver más (${n - visibles})`;
  marcar();
}

function marcar() {
  document.querySelectorAll('[data-cotizar]').forEach(b => {
    const p = TODOS.find(x => x.c === b.dataset.cotizar), on = COTIZACION.items.has(p.etiqueta);
    b.classList.toggle('on', on);
    b.textContent = on ? 'Quitar' : 'Cotizar';
    b.setAttribute('aria-label', on ? `Quitar ${p.etiqueta} de tu cotización` : `Cotizar ${p.etiqueta}`);
  });
  const n = COTIZACION.items.size;
  $('bar').hidden = !n;
  $('bar').textContent = `Ver cotización (${n})`;
}

function ver(c) {
  const p = TODOS.find(x => x.c === c);
  $('fcuerpo').innerHTML = `<div class="ftop"><h2 id="ftitulo">${esc(p.nombre)}</h2><button class="cerrar" data-cerrar>Cerrar</button></div>
    <div class="fdos"><div class="foto">${foto(p, true)}</div><div>
      <dl><dt>Código interno</dt><dd>${esc(p.c)}</dd><dt>Código de fábrica</dt><dd>${esc(p.f)}</dd>${p.e ? `<dt>Marca del sistema original</dt><dd>${esc(p.e)}</dd>` : ''}</dl>
      <p class="det">${esc(p.d)}</p>${precio(p)}${boton(p)}</div></div>`;
  marcar();
  $('ficha').showModal();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-cotizar]');
  if (b) {
    const t = TODOS.find(p => p.c === b.dataset.cotizar).etiqueta;
    if (!COTIZACION.items.delete(t)) COTIZACION.items.add(t);
    COTIZACION.guardar(COTIZACION.nota);
    marcar();
    return;
  }
  if (e.target.closest('[data-cerrar]') || e.target === $('ficha')) { $('ficha').close(); return; }
  const li = e.target.closest('#lista li');
  if (li && !String(getSelection())) ver(li.querySelector('[data-ver]').dataset.ver);
});
$('vermas').onclick = () => { const i = visibles; visibles += PAGINA; dibujar(); $('lista').children[i].querySelector('button').focus({ preventScroll: true }); };
$('limpiar').onclick = () => { CAMPOS.forEach(k => { $(k).value = ''; }); $('disp').checked = false; filtrar(); $('q').focus(); };
$('mas').onclick = () => $('mas').setAttribute('aria-expanded', $('campos').classList.toggle('abierto'));
$('preguntar').onclick = () => COTIZACION.guardar(CAMPOS.map(k => $(k).value.trim()).filter(Boolean).join(' '));
$('filtros').oninput = () => filtrar();
$('filtros').onsubmit = e => { e.preventDefault(); document.activeElement.blur(); $('cuenta').scrollIntoView(); };

const opciones = (id, k) => $(id).append(...[...new Set(TODOS.map(p => p[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')).map(x => new Option(x, x)));
opciones('producto', 't'); opciones('marca', 'm'); opciones('sistema', 'e');
const inicio = new URLSearchParams(location.search);
CAMPOS.forEach(k => { if (inicio.get(k)) $(k).value = inicio.get(k); });
$('disp').checked = inicio.get('disp') === '1';
filtrar();
// Al volver con el botón Atrás, la lista de cotización puede haber cambiado.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
