const API = '/api/reservas/';
const WHATSAPP = '56996425528';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dia = (f, o) => new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', ...o }).format(new Date(f + 'T12:00:00Z'));
const largo = f => dia(f, { weekday: 'long', day: 'numeric', month: 'long' });
const elegido = n => document.querySelector(`input[name="${n}"]:checked`)?.value;
const opcion = (n, v, t, extra = '', off = false) => `<label><input type="radio" name="${n}" value="${esc(v)}" required${off ? ' disabled' : ''}><span>${esc(t)}${extra ? `<small>${esc(extra)}</small>` : ''}</span></label>`;
let sucursales = {}, dias = [], pedido = 0;

function error(m) { $('error').textContent = m || ''; $('error').hidden = !m; if (m) $('error').scrollIntoView({ block: 'center' }); }
async function pedir(url, opciones) {
  let r, j;
  try { r = await fetch(url, opciones); j = await r.json(); } catch { throw new Error('No pudimos conectar con la agenda. Revisa tu internet e intenta de nuevo.'); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'No se pudo completar la reserva.'), { status: r.status });
  return j;
}

async function cargarDias() {
  const s = elegido('sucursal'), n = ++pedido, antes = elegido('fecha');
  $('paso-dia').disabled = $('paso-hora').disabled = true;
  $('dias').innerHTML = '<p>Buscando días libres…</p>'; $('horas').innerHTML = '<p>Elige primero el día.</p>';
  try {
    const j = await pedir(`${API}?sucursal=${encodeURIComponent(s)}`);
    if (n !== pedido) return; // ya se eligió otra sucursal
    dias = j.dias;
    const libres = d => d.horas.some(h => h.libres > 0);
    $('dias').innerHTML = dias.some(libres) ? dias.map(d => opcion('fecha', d.fecha, dia(d.fecha, { weekday: 'short', day: 'numeric', month: 'short' }), libres(d) ? '' : 'No disponible', !libres(d))).join('') : '<p>No quedan días libres por ahora. Escríbenos por WhatsApp.</p>';
    $('paso-dia').disabled = false;
    const mismo = [...document.querySelectorAll('input[name="fecha"]')].find(i => i.value === antes && !i.disabled);
    if (mismo) { mismo.checked = true; verHoras(); }
  } catch (e) { if (n === pedido) { $('dias').innerHTML = '<p>No pudimos cargar los días.</p>'; error(e.message); } }
}
function verHoras() {
  const d = dias.find(x => x.fecha === elegido('fecha'));
  $('horas').innerHTML = d.horas.map(h => opcion('hora', h.h, h.h, h.libres ? '' : 'No disponible', !h.libres)).join('');
  $('paso-hora').disabled = false;
}

$('form').addEventListener('change', e => {
  error();
  if (e.target.name === 'sucursal') cargarDias();
  if (e.target.name === 'fecha') verHoras();
});
$('form').addEventListener('submit', async e => {
  e.preventDefault(); error();
  if (!elegido('fecha') || !elegido('hora')) return error('Elige el día y la hora.');
  const datos = Object.fromEntries(new FormData($('form')));
  $('enviar').disabled = true; $('enviar').textContent = 'Reservando…';
  try {
    const r = await pedir(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    const filas = { Sucursal: `${r.sucursal.nombre}, ${r.sucursal.direccion}`, Día: largo(r.fecha), 'Hora de llegada': r.hora, Servicio: r.servicio, Vehículo: datos.vehiculo };
    $('resumen').innerHTML = Object.entries(filas).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('avisar').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola, reservé hora en la página: ${r.servicio}, ${largo(r.fecha)} a las ${r.hora}, sucursal ${r.sucursal.nombre}. Soy ${datos.nombre}.`)}`;
    $('form').hidden = true; document.querySelectorAll('.intro, h1').forEach(x => x.hidden = true);
    $('lista').hidden = false; $('lista').focus(); scrollTo(0, 0);
  } catch (err) {
    if (err.status === 409) await cargarDias();
    error(err.message);
  } finally { $('enviar').disabled = false; $('enviar').textContent = 'Reservar hora'; }
});

(async () => {
  try {
    const j = await pedir(API); sucursales = j.sucursales;
    $('sucursales').innerHTML = Object.entries(sucursales).map(([k, s]) => opcion('sucursal', k, s.nombre, s.direccion)).join('');
    $('servicios').innerHTML = j.servicios.map(s => opcion('servicio', s, s)).join('');
    const pide = new URLSearchParams(location.search).get('servicio');
    const i = [...document.querySelectorAll('input[name="servicio"]')].find(x => x.value === pide); if (i) i.checked = true;
  } catch (e) { error(e.message); $('enviar').disabled = true; }
})();
