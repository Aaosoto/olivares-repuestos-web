// Cloudflare Worker: atiende /api/reservas/. El resto de la página son archivos y se entregan solos.
// AGENDA_TOKEN es un secreto que se escribe en el panel de Cloudflare, nunca en este repositorio, que es público.
import { atender, limpiar, preparar } from './agenda.mjs';

let listo; // las tablas se crean solas la primera vez
const tablas = db => (listo ??= preparar(db).catch(e => { listo = undefined; throw e; }));
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!/^\/api\/reservas\/?$/.test(url.pathname)) return json({ error: 'No existe.' }, 404);
    try {
      let cuerpo;
      if (req.method === 'POST') {
        if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'Solicitud no válida.' }, 415);
        const t = await req.text();
        if (t.length > 4000) return json({ error: 'Solicitud demasiado larga.' }, 413);
        try { cuerpo = JSON.parse(t); } catch { return json({ error: 'Solicitud no válida.' }, 400); }
      }
      const token = env.AGENDA_TOKEN || '', dado = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      const autorizado = token.length >= 32 && await hash(token) === await hash(dado);
      const ip = (await hash(token + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 16);
      await tablas(env.DB);
      const r = await atender({ metodo: req.method, query: Object.fromEntries(url.searchParams), cuerpo, ip, autorizado }, env.DB);
      return json(r.body, r.status);
    } catch (e) {
      console.error(e);
      return json({ error: 'No pudimos conectar con la agenda. Intenta de nuevo en un momento.' }, 500);
    }
  },
  async scheduled(evento, env) { await tablas(env.DB); await limpiar(env.DB); },
};
