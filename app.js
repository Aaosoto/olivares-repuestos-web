// Número que recibe las cotizaciones. También aparece en reservar/ y catalogo/.
const WHATSAPP = '56996425528';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const picked = COTIZACION.items; // lo anotado en el catálogo
let quoteVisible = false;

function drawList() {
  $('list').innerHTML = [...picked].map(n => `<li>${esc(n)}<button data-del="${esc(n)}" aria-label="Quitar ${esc(n)}">Quitar</button></li>`).join('')
    || '<li>Aún no eliges un repuesto. También puedes describirlo en el comentario.</li>';
  $('again').textContent = picked.size ? 'Agregar otro repuesto' : 'Buscar en el catálogo';
  $('note').setCustomValidity('');
  $('bar').hidden = !picked.size || quoteVisible;
  $('bar').textContent = `Ver cotización (${picked.size})`;
}
$('list').onclick = e => {
  if (picked.delete(e.target.dataset.del)) { COTIZACION.guardar(''); drawList(); $('mine').focus({ preventScroll: true }); }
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
// Lo que se buscó en el catálogo sin resultados llega como comentario.
if (COTIZACION.nota) { $('note').value = COTIZACION.nota; COTIZACION.guardar(''); }
drawList();
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
new IntersectionObserver(([e]) => { quoteVisible = e.isIntersecting; $('bar').hidden = !picked.size || quoteVisible; }).observe($('cotizar'));
