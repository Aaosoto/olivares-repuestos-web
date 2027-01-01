// Repuestos anotados para cotizar. Lo comparten la portada y el catálogo mientras la pestaña esté abierta.
const COTIZACION = (() => {
  const CLAVE = 'olivares-cotizacion';
  let d = {};
  try { d = JSON.parse(sessionStorage.getItem(CLAVE)) || {}; } catch { /* sin almacenamiento: dura solo esta página */ }
  const items = new Set(Array.isArray(d.items) ? d.items : []);
  const guardar = nota => { try { sessionStorage.setItem(CLAVE, JSON.stringify({ items: [...items], nota })); } catch { /* idem */ } };
  return { items, nota: d.nota || '', guardar };
})();
