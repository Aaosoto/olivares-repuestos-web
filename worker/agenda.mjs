// Reglas de la agenda. Para cambiar horarios, cupos, servicios o feriados se edita solo CONFIG.
export const CONFIG = {
  zona: 'America/Santiago',
  sucursales: {
    coquimbo: { nombre: 'Coquimbo', direccion: 'Av. Baquedano 1041' },
    'la-serena': { nombre: 'La Serena', direccion: 'Av. Francisco de Aguirre 0135' },
  },
  servicios: ['Cambio de aceite', 'Alternador y motor de partida', 'Mantención', 'Scanner'],
  dias: [1, 2, 3, 4, 5], // lunes a viernes
  // Feriados de Chile que caen de lunes a viernes. Agregar los de cada año nuevo.
  feriados: ['2027-01-01', '2027-03-26', '2027-05-21', '2027-06-21', '2027-06-28', '2027-07-16', '2027-09-17', '2027-10-11', '2027-11-01', '2027-12-08'],
  horas: ['09:00', '10:00', '11:00'], // hora de llegada: se recibe solo antes de las 12
  cupos: 1, // vehículos agendados por día en cada sucursal
  anticipacion: 120, // minutos mínimos entre la reserva y la hora
  diasMax: 21, // hasta cuántos días adelante se puede reservar
  borrarDias: 7, // los datos del cliente se borran solos estos días después de la hora
};
const LIMITE = { ip: 6, fono: 3 }; // reservas por hora desde una conexión y por día con un teléfono

// UNIQUE impide que dos reservas tomen el mismo cupo. Los vehículos que el taller ingresa de más llevan cupo NULL.
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS reservas (id TEXT PRIMARY KEY, sucursal TEXT NOT NULL, fecha TEXT NOT NULL, hora TEXT NOT NULL, cupo INTEGER,
    servicio TEXT NOT NULL, nombre TEXT NOT NULL, fono TEXT NOT NULL, vehiculo TEXT NOT NULL, patente TEXT NOT NULL, comentario TEXT NOT NULL,
    estado TEXT NOT NULL, origen TEXT NOT NULL, creada TEXT NOT NULL, UNIQUE (sucursal, fecha, cupo))`,
  'CREATE TABLE IF NOT EXISTS bloqueos (clave TEXT PRIMARY KEY, fecha TEXT NOT NULL, motivo TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS limites (clave TEXT PRIMARY KEY, fecha TEXT NOT NULL, n INTEGER NOT NULL)',
];
export const preparar = db => db.batch(TABLAS.map(t => db.prepare(t)));

class Falla extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const local = d => new Intl.DateTimeFormat('sv-SE', { timeZone: CONFIG.zona, dateStyle: 'short', timeStyle: 'short' }).format(d);
const sumar = (fecha, n) => new Date(Date.parse(fecha + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const texto = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const filas = async (db, sql, ...p) => (await db.prepare(sql).bind(...p).all()).results;

export function fechas(ahora) {
  const hoy = local(ahora).slice(0, 10);
  return [...Array(CONFIG.diasMax + 1).keys()].map(n => sumar(hoy, n)).filter(f => CONFIG.dias.includes(new Date(f + 'T12:00:00Z').getUTCDay()) && !CONFIG.feriados.includes(f));
}
const leerBloqueos = async (db, hoy) => Object.fromEntries((await filas(db, 'SELECT clave, motivo FROM bloqueos WHERE fecha >= ?', hoy)).map(b => [b.clave, b.motivo]));
const bloqueada = (b, s, f, h) => `${s}|${f}` in b || `${s}|${f}|${h}` in b;

async function disponibles(s, db, ahora) {
  const minimo = local(new Date(+ahora + CONFIG.anticipacion * 6e4)), hoy = local(ahora).slice(0, 10);
  const b = await leerBloqueos(db, hoy);
  const usados = Object.fromEntries((await filas(db, 'SELECT fecha, COUNT(*) AS n FROM reservas WHERE sucursal = ? AND fecha >= ? AND cupo IS NOT NULL GROUP BY fecha', s, hoy)).map(r => [r.fecha, r.n]));
  return fechas(ahora).map(f => ({ fecha: f, horas: CONFIG.horas.map(h => ({ h, libres: (usados[f] || 0) >= CONFIG.cupos || `${f} ${h}` < minimo || bloqueada(b, s, f, h) ? 0 : 1 })) }));
}

function leer(b) {
  const r = { sucursal: b.sucursal, servicio: b.servicio, fecha: b.fecha, hora: b.hora, nombre: texto(b.nombre, 60), vehiculo: texto(b.vehiculo, 60), patente: texto(b.patente, 12).toUpperCase().replace(/[^A-Z0-9]/g, ''), comentario: texto(b.comentario, 200) };
  let fono = String(b.fono ?? '').replace(/\D/g, '');
  if (fono.length === 9) fono = '56' + fono;
  if (!Object.hasOwn(CONFIG.sucursales, r.sucursal)) throw new Falla(400, 'Elige una sucursal.');
  if (!CONFIG.servicios.includes(r.servicio)) throw new Falla(400, 'Elige un servicio.');
  if (r.nombre.length < 2) throw new Falla(400, 'Escribe tu nombre.');
  if (!/^569\d{8}$/.test(fono)) throw new Falla(400, 'Escribe un celular chileno de 9 dígitos, por ejemplo 9 1234 5678.');
  if (r.vehiculo.length < 2) throw new Falla(400, 'Escribe la marca y el modelo del vehículo.');
  if (r.patente && !/^[A-Z0-9]{5,6}$/.test(r.patente)) throw new Falla(400, 'Revisa la patente: tiene 5 o 6 letras y números.');
  return { ...r, fono };
}

async function reservar(b, db, ahora, { ip, interna }) {
  if (b.web) throw new Falla(400, 'No se pudo guardar la reserva.'); // campo oculto: solo lo llenan los robots
  const r = leer(b), creada = local(ahora), hoy = creada.slice(0, 10);
  const minimo = local(new Date(+ahora + (interna ? -60 : CONFIG.anticipacion) * 6e4));
  if (!fechas(ahora).includes(r.fecha) || !CONFIG.horas.includes(r.hora) || `${r.fecha} ${r.hora}` < minimo || bloqueada(await leerBloqueos(db, hoy), r.sucursal, r.fecha, r.hora)) throw new Falla(409, 'Esa hora ya no está disponible. Elige otra.');
  if (!interna) {
    const sumarUno = clave => db.prepare('INSERT INTO limites (clave, fecha, n) VALUES (?, ?, 1) ON CONFLICT (clave) DO UPDATE SET n = n + 1 RETURNING n').bind(clave, hoy);
    const [i, f] = await db.batch([sumarUno(`ip|${ip}|${creada.slice(0, 13)}`), sumarUno(`fono|${r.fono}|${hoy}`)]);
    if (i.results[0].n > LIMITE.ip || f.results[0].n > LIMITE.fono) throw new Falla(429, 'Ya hiciste varias reservas. Escríbenos por WhatsApp y te ayudamos.');
  }
  const id = crypto.randomUUID();
  // El taller sí puede ingresar más vehículos que el cupo de la página, si tiene espacio (cupo NULL).
  for (const cupo of [...Array(CONFIG.cupos).keys(), ...(interna ? [null] : [])]) {
    const listo = await filas(db, `INSERT INTO reservas (id, sucursal, fecha, hora, cupo, servicio, nombre, fono, vehiculo, patente, comentario, estado, origen, creada)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activa', ?, ?) ON CONFLICT (sucursal, fecha, cupo) DO NOTHING RETURNING id`,
    id, r.sucursal, r.fecha, r.hora, cupo, r.servicio, r.nombre, r.fono, r.vehiculo, r.patente, r.comentario, interna ? 'local' : 'web', creada);
    if (listo.length) return { ok: true, id, sucursal: CONFIG.sucursales[r.sucursal], servicio: r.servicio, fecha: r.fecha, hora: r.hora };
  }
  throw new Falla(409, 'Ese día ya se ocupó. Elige otro.');
}

async function cancelar(id, db) {
  const r = await db.prepare("SELECT sucursal, fecha, cupo FROM reservas WHERE id = ? AND estado = 'activa'").bind(id).first();
  if (!r) return { ok: true };
  const pasos = [db.prepare("UPDATE reservas SET estado = 'cancelada', cupo = NULL WHERE id = ?").bind(id)];
  // Si ese día el taller ingresó otro vehículo, el cupo pasa a ese y el día sigue ocupado.
  if (r.cupo !== null) pasos.push(db.prepare("UPDATE OR IGNORE reservas SET cupo = ? WHERE id = (SELECT id FROM reservas WHERE sucursal = ? AND fecha = ? AND estado = 'activa' AND cupo IS NULL LIMIT 1)").bind(r.cupo, r.sucursal, r.fecha));
  await db.batch(pasos);
  return { ok: true };
}

async function administrar(b, db, ahora) {
  if (b.accion === 'crear') return reservar(b, db, ahora, { interna: true });
  if (b.accion === 'cancelar') return cancelar(texto(b.id, 40), db);
  if (b.accion === 'bloquear' || b.accion === 'desbloquear') {
    if (!Object.hasOwn(CONFIG.sucursales, b.sucursal) || !/^\d{4}-\d\d-\d\d$/.test(b.fecha) || (b.hora && !CONFIG.horas.includes(b.hora))) throw new Falla(400, 'Bloqueo no válido.');
    const clave = [b.sucursal, b.fecha, b.hora].filter(Boolean).join('|');
    if (b.accion === 'bloquear') await db.prepare('INSERT OR REPLACE INTO bloqueos (clave, fecha, motivo) VALUES (?, ?, ?)').bind(clave, b.fecha, texto(b.motivo, 60) || 'Bloqueado').run();
    else await db.prepare('DELETE FROM bloqueos WHERE clave = ?').bind(clave).run();
    return { ok: true };
  }
  throw new Falla(400, 'Acción no válida.');
}

async function listar(db, ahora) {
  const reservas = await filas(db, 'SELECT id, sucursal, fecha, hora, servicio, nombre, fono, vehiculo, patente, comentario, estado, origen, creada FROM reservas ORDER BY fecha, hora');
  return { ok: true, hora: local(ahora), config: CONFIG, reservas, bloqueos: await leerBloqueos(db, local(ahora).slice(0, 10)) };
}

// Se ejecuta una vez al día: borra los datos de clientes que ya no hacen falta.
export async function limpiar(db, ahora = new Date()) {
  const hoy = local(ahora).slice(0, 10);
  await db.batch([
    db.prepare('DELETE FROM reservas WHERE fecha < ?').bind(sumar(hoy, -CONFIG.borrarDias)),
    db.prepare('DELETE FROM bloqueos WHERE fecha < ?').bind(hoy),
    db.prepare('DELETE FROM limites WHERE fecha < ?').bind(hoy),
  ]);
}

export async function atender({ metodo, query = {}, cuerpo = {}, ip = '', autorizado = false }, db, ahora = new Date()) {
  try {
    if (metodo === 'GET') {
      if (query.admin) { if (!autorizado) throw new Falla(401, 'No autorizado.'); return { status: 200, body: await listar(db, ahora) }; }
      if (!Object.hasOwn(CONFIG.sucursales, query.sucursal)) return { status: 200, body: { sucursales: CONFIG.sucursales, servicios: CONFIG.servicios } };
      return { status: 200, body: { dias: await disponibles(query.sucursal, db, ahora) } };
    }
    if (metodo !== 'POST') throw new Falla(405, 'Método no permitido.');
    if (!cuerpo || typeof cuerpo !== 'object') throw new Falla(400, 'Solicitud no válida.');
    if (cuerpo.accion) { if (!autorizado) throw new Falla(401, 'No autorizado.'); return { status: 200, body: await administrar(cuerpo, db, ahora) }; }
    return { status: 200, body: await reservar(cuerpo, db, ahora, { ip }) };
  } catch (e) {
    if (e instanceof Falla) return { status: e.status, body: { error: e.message } };
    throw e;
  }
}
