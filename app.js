// Datos editables: número que recibe las cotizaciones y catálogo.
const WHATSAPP = '56996425528';
const IMG = 'img/';
const CATS = {
  Alternador: { img: 're-ga021.jpg', items: [
    ['Regulador de voltaje', 'Controla la carga de la batería'],
    ['Placa de diodos', 'Rectifica la corriente del alternador'],
    ['Rotor', 'Genera el campo magnético'],
    ['Polea', 'Transmite el giro de la correa']] },
  'Motor de partida': { img: 'be-1808.jpg', items: [
    ['Bendix', 'Acopla la partida con el motor'],
    ['Porta carbones', 'Sostiene los carbones de contacto'],
    ['Inducido', 'Parte giratoria del motor de partida'],
    ['Solenoide', 'Acciona el bendix y da el contacto']] },
  'Aceites y filtros': { img: 'imagenes-pagina-web.jpg', items: [
    ['Aceite 10W-40', 'Aceite de motor'],
    ['Aceite 5W-20', 'Aceite de motor'],
    ['Aceite 20W-40', 'Aceite de motor'],
    ['Filtro de aceite', 'Para tu próximo cambio de aceite']] },
};
const PARTS = Object.entries(CATS).flatMap(([cat, c]) => c.items.map(([name, desc]) => ({ cat, name, desc })));

const $ = id => document.getElementById(id);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const picked = new Set();
let query = '', quoteVisible = false;

// Catálogo: los productos vienen de productos.js. ALIAS suma otras formas de pedir el mismo repuesto.
const ALIAS = { 'Placa de diodos': 'rectificador diodo', Solenoide: 'automatico', 'Porta carbones': 'portacarbon escobillas', 'Regulador de voltaje': 'regulador', 'Motor de partida': 'arranque burro', 'Aceite y lubricante': 'aceite lubricante' };
const PAGE = 12;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CATALOG = (typeof PRODUCTOS === 'undefined' ? [] : PRODUCTOS).map(p => {
  const name = [p.t, p.m].filter(Boolean).join(' '), text = `${name} ${ALIAS[p.t] || ''} ${p.f} ${p.c} ${p.d}`;
  return { ...p, name, label: `${name} ${p.f} (código ${p.c})`, kind: norm(`${name} ${ALIAS[p.t] || ''}`),
    all: norm(text), words: text.split(/[^\p{L}\d]+/u).map(norm) };
});
let cat = '', shown = PAGE;
const stems = () => norm(query).split(' ').filter(Boolean).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
// Las palabras cortas ("h1", "kia") calzan solo al inicio de una palabra, para no aparecer dentro de un código.
// Primero lo que calza con el tipo de repuesto y luego las palabras exactas ("h1" antes que "h100").
const rank = (p, ws) => ws.reduce((n, w) => n + (p.kind.includes(w) ? 10 : 0) + (p.words.includes(w) ? 1 : 0), 0);
const inCatalog = () => {
  const ws = stems();
  return CATALOG.filter(p => ws.every(w => w.length > 3 ? p.all.includes(w) : p.words.some(x => x.startsWith(w))))
    .map(p => [rank(p, ws), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
};

function drawCatalog() {
  const hits = inCatalog(), list = hits.filter(p => !cat || p.t === cat);
  $('catalogo').hidden = !hits.length;
  $('cats').innerHTML = ['', ...new Set(hits.map(p => p.t))].map(c =>
    `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c) || 'Todos'} <small>${c ? hits.filter(p => p.t === c).length : hits.length}</small></button>`).join('');
  $('products').innerHTML = list.slice(0, shown).map(p => {
    return `<li>${p.i ? `<img src="${IMG}productos/${esc(p.i)}" alt="${esc(p.name)} ${esc(p.f)}" loading="lazy" width="480" height="480">` : '<div class="nophoto">Foto a pedido</div>'}
      <h4>${esc(p.name)}</h4><p class="ref">${esc(p.f)}</p><p class="desc">${esc(p.d)}</p>${p.d.length > 90 ? '<button class="full" aria-expanded="false">Ver detalle</button>' : ''}
      <p class="price">${p.p ? '$' + p.p.toLocaleString('es-CL') : 'Consultar precio'}<small>${p.s ? 'Disponible' : 'Consultar stock'}</small></p>
      <button class="add" data-part="${esc(p.label)}"></button></li>`;
  }).join('');
  mark();
  $('more').hidden = list.length <= shown;
  $('more').textContent = `Ver más (${list.length - shown})`;
  return hits.length;
}

function drawGrid() {
  // Sin la "s" final, "reguladores" también encuentra "regulador".
  const words = stems();
  const found = PARTS.filter(p => words.every(w => norm(`${p.name} ${p.cat} ${p.desc}`).includes(w)));
  // Al buscar, si hay productos concretos se muestran solo esos.
  const products = drawCatalog(), total = products || found.length;
  $('grid').hidden = !!query && products > 0;
  $('count').hidden = !query;
  $('result').textContent = `${total} ${total === 1 ? 'resultado' : 'resultados'} para “${query}”`;
  $('grid').innerHTML = Object.entries(CATS).map(([cat, c]) => {
    const rows = found.filter(p => p.cat === cat);
    return rows.length ? `<article><img src="${IMG + c.img}" alt="" loading="lazy" width="1000" height="1000"><h3>${cat}</h3><ul>${rows.map(p => {
      return `<li><span><b>${p.name}</b><small>${p.desc}</small></span><button data-part="${p.name}"></button></li>`;
    }).join('')}</ul></article>` : '';
  }).join('') || '<div class="none"><h3>No aparece en la lista, pero puede que lo tengamos</h3><p><a class="link" href="#cotizar" id="ask">Preguntar por este repuesto</a></p></div>';
  mark();
}

function drawList() {
  $('list').innerHTML = [...picked].map(n => `<li>${esc(n)}<button data-del="${esc(n)}" aria-label="Quitar ${esc(n)}">Quitar</button></li>`).join('')
    || '<li>Aún no eliges un repuesto. También puedes describirlo en el comentario.</li>';
  $('again').textContent = picked.size ? 'Agregar otro repuesto' : 'Ver repuestos';
  $('note').setCustomValidity('');
  $('bar').hidden = !picked.size || quoteVisible;
  $('bar').textContent = `Ver cotización (${picked.size})`;
}

// Pone al día los botones del listado y del catálogo sin volver a dibujarlos.
function mark() {
  document.querySelectorAll('[data-part]').forEach(b => {
    const n = b.dataset.part, on = picked.has(n);
    b.classList.toggle('on', on);
    b.textContent = on ? 'Anotado' : 'Cotizar';
    b.setAttribute('aria-label', on ? `Ver ${n} en tu cotización` : `Cotizar ${n}`);
  });
}
// Anota el repuesto y lleva a la cotización. En pantallas angostas, directo a la lista.
function quotePart(name) {
  picked.add(name);
  mark(); drawList();
  $(matchMedia('(max-width:960px)').matches ? 'mine' : 'cotizar').scrollIntoView();
  $('mine').focus({ preventScroll: true });
}

function search(text) { query = text; cat = ''; shown = PAGE; drawGrid(); }
$('clear').onclick = () => { $('q').value = ''; search(''); };
$('grid').onclick = e => {
  if (e.target.dataset.part) quotePart(e.target.dataset.part);
  if (e.target.id === 'ask') $('note').value = query;
};
$('cats').onclick = e => {
  const b = e.target.closest('button');
  if (b) { cat = b.dataset.cat; shown = PAGE; drawCatalog(); [...$('cats').children].find(x => x.dataset.cat === cat).focus(); }
};
$('products').onclick = e => {
  if (e.target.dataset.part) quotePart(e.target.dataset.part);
  if (e.target.className === 'full') {
    const open = e.target.previousElementSibling.classList.toggle('open');
    e.target.setAttribute('aria-expanded', open); e.target.textContent = open ? 'Ver menos' : 'Ver detalle';
  }
};
$('more').onclick = () => { const i = shown; shown += PAGE; drawCatalog(); $('products').children[i].querySelector('button').focus({ preventScroll: true }); };
$('list').onclick = e => {
  if (picked.delete(e.target.dataset.del)) { mark(); drawList(); $('mine').focus({ preventScroll: true }); }
};
$('find').onsubmit = e => {
  e.preventDefault();
  search($('q').value.trim());
  $('repuestos').scrollIntoView();
};

$('quote').onsubmit = e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  $('note').setCustomValidity(picked.size || v('note') || v('part') ? '' : 'Elige un repuesto, escribe el número de la pieza o descríbelo aquí.');
  if (!$('quote').reportValidity()) return;
  const lines = ['Hola, quiero cotizar repuestos.', '',
    ...[...picked].map(n => `- ${n}`), v('note') && `Comentario: ${v('note')}`, '',
    v('part') && `Número de pieza: ${v('part')}`,
    `Vehículo: ${[v('brand'), v('year'), v('engine')].filter(Boolean).join(', ')}`, `Sucursal: ${v('branch')}`,
    $('photo').checked && '\nTe envío la foto de la pieza a continuación.'];
  window.open(wa(lines.filter(l => l !== false && l !== undefined).join('\n').replace(/\n{3,}/g, '\n\n')), '_blank', 'noopener');
};
$('note').oninput = $('part').oninput = () => $('note').setCustomValidity('');

document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); });
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
$('nav').onclick = e => { if (e.target.closest('a')) { $('nav').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); } };
$('yr').textContent = new Date().getFullYear();
drawGrid(); drawList();
new IntersectionObserver(([e]) => { quoteVisible = e.isIntersecting; $('bar').hidden = !picked.size || quoteVisible; }).observe($('cotizar'));
