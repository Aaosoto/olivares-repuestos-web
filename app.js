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

function drawGrid() {
  // Sin la "s" final, "reguladores" también encuentra "regulador".
  const words = norm(query).split(' ').filter(Boolean).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
  const found = PARTS.filter(p => words.every(w => norm(`${p.name} ${p.cat} ${p.desc}`).includes(w)));
  $('count').hidden = !query;
  $('result').textContent = `${found.length} ${found.length === 1 ? 'resultado' : 'resultados'} para “${query}”`;
  $('grid').innerHTML = Object.entries(CATS).map(([cat, c]) => {
    const rows = found.filter(p => p.cat === cat);
    return rows.length ? `<article><img src="${IMG + c.img}" alt="" loading="lazy" width="1000" height="1000"><h3>${cat}</h3><ul>${rows.map(p => {
      const on = picked.has(p.name);
      return `<li><span><b>${p.name}</b><small>${p.desc}</small></span><button data-part="${p.name}" class="${on ? 'on' : ''}" aria-label="${on ? `Ver ${p.name} en tu cotización` : `Cotizar ${p.name}`}">${on ? 'Anotado' : 'Cotizar'}</button></li>`;
    }).join('')}</ul></article>` : '';
  }).join('') || '<div class="none"><h3>No aparece en la lista, pero puede que lo tengamos</h3><p><a class="link" href="#cotizar" id="ask">Preguntar por este repuesto</a></p></div>';
}

function drawList() {
  $('list').innerHTML = [...picked].map(n => `<li>${n}<button data-del="${n}" aria-label="Quitar ${n}">Quitar</button></li>`).join('')
    || '<li>Aún no eliges un repuesto. También puedes describirlo en el comentario.</li>';
  $('more').textContent = picked.size ? 'Agregar otro repuesto' : 'Ver repuestos';
  $('note').setCustomValidity('');
  $('bar').hidden = !picked.size || quoteVisible;
  $('bar').textContent = `Ver cotización (${picked.size})`;
}

// Anota el repuesto y lleva a la cotización. En pantallas angostas, directo a la lista.
function quotePart(name) {
  picked.add(name);
  drawGrid(); drawList();
  $(matchMedia('(max-width:960px)').matches ? 'mine' : 'cotizar').scrollIntoView();
  $('mine').focus({ preventScroll: true });
}

$('clear').onclick = () => { query = $('q').value = ''; drawGrid(); };
$('grid').onclick = e => {
  const n = e.target.dataset.part;
  if (n) quotePart(n);
  if (e.target.id === 'ask') $('note').value = query;
};
$('list').onclick = e => {
  if (picked.delete(e.target.dataset.del)) { drawGrid(); drawList(); $('mine').focus({ preventScroll: true }); }
};
$('find').onsubmit = e => {
  e.preventDefault();
  query = $('q').value.trim();
  drawGrid();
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
