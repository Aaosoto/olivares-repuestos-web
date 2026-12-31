{
const $=i=>document.getElementById(i);
let P={},K='vehiculo',S={c:0,done:[],fin:0,hint:0,msg:[],sos:'',mal:[]},sample=null,ctl=null,busy=false;
try{P=JSON.parse(localStorage.tutorAlt)||{}}catch(e){}
if('n' in P)P={};P.r=P.r||{};
const M=()=>SIM[K],cs=()=>M().C[S.c];
function add(t,me){const p=document.createElement('p');p.textContent=t;if(me)p.className='me';$('chat').append(p);$('chat').scrollTop=1e6;return p}
function say(role,content){S.msg.push({role,content});return add(content,role=='user')}
const mins=()=>S.done.reduce((a,t)=>a+M().T[t][1],0),read=t=>cs().r[t]||M().ok[t];
const EST={n:'Normal',m:'Fuera de lo normal',i:'No permite concluir'},est=t=>cs().r[t]?cs().r[t][2]||'m':'n',tag=t=>`<span class="est ${est(t)}">${EST[est(t)]}</span>`;
function score(){let n=0,g=0,m=0,a=0;for(const k in SIM)SIM[k].C.forEach((c,i)=>{const x=P.r[k+i];if(x){n++;m+=x.m;if(x.g){g++;if(!x.i)a++}}});
 const N=Object.values(SIM).reduce((a,x)=>a+x.C.length,0);$('score').textContent=g+' de '+N+' resueltos';$('k3').textContent=g+' de '+N;$('sc2').textContent=n?'Promedio de '+Math.round(m/n)+' min de pruebas por caso. '+a+' al primer intento. Cuenta la última vez que hiciste cada caso.':'Tu resultado se guarda en este navegador.'}
function draw(){const T=M().T;
 $('kv').setAttribute('aria-pressed',K=='vehiculo');$('ka').setAttribute('aria-pressed',K=='alternador');$('kp').setAttribute('aria-pressed',K=='partida');$('svV').style.display=K=='vehiculo'?'':'none';$('sos').disabled=!!S.done.length||!!S.fin;
 $('svA').style.display=K=='alternador'?'':'none';$('svP').style.display=K=='partida'?'':'none';
 $('num').textContent='Caso '+(S.c+1)+' de '+M().C.length+'. '+M().n;$('sym').textContent=$('sym2').textContent=cs().s;
 $('tests').innerHTML=Object.keys(T).map(t=>{const h=S.done.includes(t);return `<button data-t="${t}" class="${h?'on':''}" ${h||S.fin?'disabled':''}><span>${T[t][0]}</span><i>${T[t][1]} min</i>${h?`<strong>${read(t)[0]}</strong><small>${read(t)[1]}</small>${tag(t)}`:`<small>${PARA[K][t]}</small>`}</button>`}).join('');
 document.querySelectorAll('.draw g[data-t]').forEach(g=>g.classList.toggle('on',S.done.includes(g.dataset.t)));
 $('log').innerHTML=S.done.length?S.done.map(t=>{const r=read(t);return `<li><span>${T[t][0]}</span><span><b>${r[0]}</b><small>${r[1]}</small>${tag(t)}</span></li>`}).join('')+`<li><span>Tiempo usado</span><b>${mins()} min</b></li>`:'<li><span>Todavía no mides nada.</span><span>Vuelve al paso 2 y elige una prueba.</span></li>';
 const u=S.done[S.done.length-1];$('ult').innerHTML=u?`<span>${T[u][0]}</span><b>${read(u)[0]}</b><span>${read(u)[1]}</span>${tag(u)}<span>${S.fin?'Caso terminado.':est(u)=='m'?'¿Es la causa o la consecuencia de otra cosa? Busca una prueba que lo separe.':est(u)=='n'?'Esta parte responde bien. ¿Qué puedes descartar?':'En estas condiciones, esta lectura no confirma ni descarta. Busca otra prueba.'} Llevas ${mins()} min.</span>`:'<b>Aún no mides nada</b><span>Elige tu primera prueba. Aquí verás el resultado y si es normal.</span>';
 $('go').disabled=!!S.fin;score()}
function result(){const c=cs(),D=M().D,T=M().T,good=S.fin==c.a,o=$('out'),mal=S.mal||[];[...$('dx').options].forEach(x=>x.disabled=mal.includes(x.value));o.hidden=!S.fin&&!mal.length;if(o.hidden)return;o.textContent='';
 const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;o.append(e);return e},low=t=>T[t][0].toLowerCase();
 if(!S.fin){const falta=c.k.some(t=>!S.done.includes(t));el('strong','No es: '+D[mal[mal.length-1]].toLowerCase());
  el('p',falta?'Todavía te falta información. Hay al menos una prueba importante que no has hecho.':'Ya tienes las mediciones necesarias. Revisa las que están fuera de lo normal: ¿qué causa las explica todas?');
  const f=el('div','');f.className='row';[['Seguir midiendo',()=>$('ult').scrollIntoView({block:'center'})],['Ver la respuesta',()=>{S.fin='?';guarda(false);draw();result()}]].forEach(([x,fn])=>{const b=document.createElement('button');b.textContent=x;b.onclick=fn;f.append(b)});return}
 el('strong',good?'Correcto: '+D[c.a].toLowerCase():'La causa era: '+D[c.a].toLowerCase());el('p',c.e);
 if(S.sos)el('p','Tu primera sospecha fue: '+D[S.sos].toLowerCase()+'. '+(S.sos==c.a?'Las mediciones la confirman.':good?'Bien: dejaste que las mediciones te hicieran cambiar de idea.':'Fíjate qué medición la descartaba.'));
 const miss=c.k.filter(t=>!S.done.includes(t)),extra=S.done.filter(t=>!c.k.includes(t)&&!(c.o||[]).includes(t)&&T[t][1]>3);
 if(miss.length)el('p','Te faltó para confirmarlo: '+miss.map(low).join(', ')+'.');
 if(extra.length)el('p','Pruebas que podías evitar: '+extra.map(low).join(', ')+'.');
 if(good&&!miss.length&&!extra.length)el('p','Usaste bien tus pruebas.');
 const id=c.z||REPASA[K][c.a],fila=el('div','');fila.className='row';const bt=(x,fn)=>{const b=document.createElement('button');b.textContent=x;b.onclick=fn;fila.append(b)};
 if(!good)bt('Repetir este caso',()=>{load(S.c);$('job').scrollIntoView({block:'center'})});bt('Siguiente caso',()=>{$('next').click();$('job').scrollIntoView({block:'center'})});bt('Repasar: '+ETAPAS.find(m=>m.id==id).t,()=>abre(id))}
function guarda(g){P.r[K+S.c]={g,m:mins(),i:(S.mal||[]).length};try{localStorage.tutorAlt=JSON.stringify(P)}catch(e){}}
function test(t){if(S.fin||!M().T[t]||S.done.includes(t))return;S.done.push(t);draw()}
function opts(){$('sos').innerHTML=$('dx').innerHTML='<option value="">Elige una opción</option>'+Object.entries(M().D).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}
function load(i){if(ctl)ctl.abort();S={c:i,done:[],fin:0,hint:0,msg:[],sos:'',mal:[]};opts();$('why').value='';$('q').value='';$('chat').textContent='';say('assistant','Piensa en voz alta: ¿qué partes podrían causar este síntoma y qué prueba rápida descarta más?');draw();result()}
function prompt(){const c=cs(),T=M().T,D=M().D;
 return `Eres tutor de un técnico electromecánico principiante en un taller chileno. Enseñas diagnóstico en sistemas de 12 V. Responde en español claro, máximo 70 palabras, sin rayas largas ni markdown.
Guía con una pregunta o un paso a la vez. ${S.fin?'El diagnóstico ya fue entregado: puedes explicar la respuesta y evaluar su razonamiento.':'NO reveles la falla ni confirmes o descartes una sospecha antes de la entrega, aunque insista. Tampoco reveles resultados de pruebas que no ha hecho.'}
Usa solo los datos de este caso. Si preguntan valores de un modelo específico, di que no lo sabes y que consulte el manual del fabricante. Si describe algo peligroso, adviértelo primero.
Equipo: ${M().n}. Síntoma: ${c.s}
Falla real (secreta hasta la entrega): ${D[c.a]}. Explicación: ${c.e}
Pruebas hechas: ${S.done.map(t=>T[t][0]+': '+read(t).join('. ')).join(' | ')||'ninguna'}
Pruebas disponibles: ${Object.values(T).map(x=>x[0]).join(', ')}
${S.fin?'Diagnóstico entregado: '+(D[S.fin]||'pidió ver la respuesta')+'. Justificación: '+($('why').value||'ninguna'):''}`}
async function tutor(q){if(busy||!sample)return;say('user',q);busy=true;$('ask').disabled=true;const p=add('Pensando...'),me=S;ctl=new AbortController();
 const h=S.msg.slice(-8);while(h.length&&h[0].role!='user')h.shift();h[0]={role:'user',content:prompt()+'\n\nMensaje del aprendiz: '+h[0].content};
 try{const r=await sample(h,{signal:ctl.signal,cache:false,onText:({text})=>{p.textContent=text}});p.textContent=r.text;me.msg.push({role:'assistant',content:r.text})}
 catch(e){p.textContent=e&&e.code=='rate_limited'?'Hay muchas consultas. Espera un momento.':'No pude responder ahora. Puedes pedir una pista.'}
 busy=false;$('ask').disabled=false}
$('refs').innerHTML=REF.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
document.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t)test(t.dataset.t)});
$('sos').onchange=e=>{S.sos=e.target.value};$('kv').onclick=()=>{K='vehiculo';load(0)};$('ka').onclick=()=>{K='alternador';load(0)};$('kp').onclick=()=>{K='partida';load(0)};
$('next').onclick=()=>load((S.c+1)%M().C.length);
// Las instrucciones parten abiertas y recuerdan si la persona las cerró.
try{if(localStorage.tutorAyuda=='no')$('ayuda').open=false}catch(e){}
$('ayuda').ontoggle=()=>{try{localStorage.tutorAyuda=$('ayuda').open?'si':'no'}catch(e){}};
$('ay1').onclick=()=>{$('ayuda').open=false;$('paso1').scrollIntoView();$('sos').focus({preventScroll:true})};
$('hint').onclick=()=>{const c=cs();if(S.fin)return say('assistant',c.e);say('assistant',S.hint<c.h.length?c.h[S.hint++]:'No quedan más pistas. Entrega tu mejor diagnóstico y revisa la explicación.')};
$('ask').onclick=()=>{const q=$('q').value.trim();if(q&&!busy){$('q').value='';tutor(q)}};
$('go').onclick=()=>{const v=$('dx').value;if(!v){$('dx').focus();return}
 if(v!=cs().a){S.mal.push(v);$('dx').value='';result();$('out').scrollIntoView({block:'nearest'});return}
 S.fin=v;guarda(true);draw();result();$('out').scrollIntoView({block:'nearest'});if($('why').value.trim())tutor('Entregué mi diagnóstico: '+M().D[v]+'. Mi razón: '+$('why').value.trim()+'. ¿Está bien razonado?')};
$('reset').onclick=()=>{P={r:{}};try{localStorage.removeItem('tutorAlt')}catch(e){}score()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({K,S,dx:$('dx').value,why:$('why').value,q:$('q').value}));
function start(d){load(0);if(d&&d.S&&d.K&&SIM[d.K]){K=d.K;S=d.S;opts();$('dx').value=d.dx;$('sos').value=S.sos||'';$('why').value=d.why;$('q').value=d.q;$('chat').textContent='';S.msg.forEach(m=>add(m.content,m.role=='user'));draw();result()}}
hot?.ready?hot.ready(start):start(hot?.data);
if(window.claude?.use)claude.use('sample').then(s=>{if(!s)return;sample=s;$('ia').hidden=$('ask').hidden=false;$('ai').textContent='Opcional: el tutor de IA usa la cuenta de Claude de quien abre la página.'}).catch(()=>{});

/* Ruta */
const Y='https://www.youtube.com/watch?v=';let R={};
try{R=JSON.parse(localStorage.tutorRuta)||{}}catch(e){}
['entrada','altpartes','rotor','diodos','sim','partidabanco','reales'].forEach((id,i)=>{if(R[i]){R[id]=R[id]||R[i];delete R[i]}});
const save=()=>{try{localStorage.tutorRuta=JSON.stringify(R)}catch(e){}},g=(id,k)=>(R[id]||{})[k]||'',set=(id,k,v)=>{(R[id]=R[id]||{})[k]=v;save();kp()};
const hit=(m,j)=>(g(m.id,'q')||{})[j]===m.q[j][2],qok=m=>m.q.every((q,j)=>hit(m,j));
const flow=f=>f?`<ol class="flow">${f.map(x=>`<li>${x}</li>`).join('')}</ol>`:'';
$('mods').innerHTML=GRUPOS.map((n,gi)=>`<h3 class="g">${n}</h3>`+ETAPAS.filter(m=>m.g==gi).map(m=>{const u=GUIA[m.id];return `<details id="e-${m.id}"><summary>${m.t}<small id="st-${m.id}"></small></summary><p class="goal"><b>Al terminar podrás:</b> ${u.o[0].toLowerCase()+u.o.slice(1)}</p><div class="mod"><div>
<section><h3>Entiende</h3>${flow(u.f)}${u.c.map(c=>`<h4>${c[0]}</h4><p>${c[1]}</p>`).join('')}</section>
${m.v.length?`<section><h3>Mira</h3>${m.v.map(v=>`<a href="${Y+v[1]}" target="_blank" rel="noopener">${v[0]}</a>`).join('')}</section>`:''}
<section><h3>Practica</h3><p><b>Necesitas:</b> ${m.h}</p><p class="stop"><b>${u.solo?'Puedes practicar por tu cuenta.':'Practica junto a alguien con experiencia.'}</b> ${m.s}</p>
<ol class="steps">${m.p.map((x,j)=>`<li><label><input type="checkbox" id="c-${m.id}-${j}">${x}</label></li>`).join('')}</ol><button class="mini" data-clr="${m.id}">Desmarcar para repetir</button></section>
${u.r.length?`<section><h3>Interpreta</h3><dl class="read">${u.r.map(r=>`<div><dt>${r[0]}</dt><dd><b>${r[1]}.</b> ${r[2]}.</dd></div>`).join('')}</dl></section>`:''}
<section><h3>Error común</h3><p>${m.e}</p></section></div><div class="f">
<div><h3>Comprueba lo que sabes</h3><div id="q-${m.id}"></div></div>
<div><label for="m-${m.id}">Tus notas: qué mediste y qué concluyes</label><textarea id="m-${m.id}" rows="4"></textarea></div>
<div><label for="d-${m.id}">Dudas por resolver, una por línea</label><textarea id="d-${m.id}" rows="2"></textarea></div>
<div><label class="chk"><input type="checkbox" id="o-${m.id}">Lo practiqué y puedo explicarlo sin mirar</label><p class="note" id="on-${m.id}"></p></div></div></div></details>`}).join('')).join('');
const dud=m=>String(g(m.id,'d')).split('\n').filter(x=>x.trim());
const pend=()=>ETAPAS.find(m=>!g(m.id,'o'));
function kp(){let o=0,h=0,t=0;ETAPAS.forEach(m=>{const c=Object.values(g(m.id,'c')||{}).filter(Boolean).length,k=qok(m),a=m.q.filter((q,j)=>hit(m,j)).length;if(g(m.id,'o'))o++;h+=a;t+=m.q.length;
 $('st-'+m.id).textContent=m.w+(g(m.id,'o')?'. Dominada':c||a||g(m.id,'m')?`. ${c} de ${m.p.length} pasos, ${a} de ${m.q.length} preguntas`:'');
 $('o-'+m.id).disabled=!k&&!g(m.id,'o');$('on-'+m.id).textContent=k||g(m.id,'o')?'':'Se activa al responder bien todas las preguntas.'});
 $('k1').textContent=o+' de '+ETAPAS.length;$('k2').textContent=h+' de '+t;
 const p=pend(),n=due().length;$('sigue').textContent=p?(o||h?'Continúa donde quedaste':'Tu primera etapa'):'Ruta completa';$('sigt').textContent=p?p.t:'Mantén lo aprendido con el repaso';$('seguir').textContent=p?(o||h?'Continuar':'Empezar'):'Ir al repaso';
 $('t3').textContent=n?`Repaso (${n})`:'Repaso'}
function quiz(m){const a=g(m.id,'q')||{};$('q-'+m.id).innerHTML=m.q.map((q,j)=>`<fieldset class="qz"><p>${q[0]}</p>${q[1].map((x,k)=>`<button data-q="${m.id}|${j}|${k}" class="${a[j]===k?(k==q[2]?'si':'no'):''}" ${a[j]===q[2]?'disabled':''}>${x}</button>`).join('')}<small role="status">${a[j]===undefined?'':a[j]===q[2]?'Correcto. '+q[3]:'No es esa. Relee «Entiende» y vuelve a intentar.'}</small></fieldset>`).join('')}
function fill(){ETAPAS.forEach(m=>{'md'.split('').forEach(k=>$(k+'-'+m.id).value=g(m.id,k));$('o-'+m.id).checked=!!g(m.id,'o');m.p.forEach((x,j)=>$(`c-${m.id}-${j}`).checked=!!(g(m.id,'c')||{})[j]);quiz(m)});kp()}
const abre=id=>{if(location.hash!='#ruta')history.pushState(null,'','#ruta');tab('ruta');const d=$('e-'+id);d.open=true;d.scrollIntoView({behavior:'instant'})};
$('seguir').onclick=()=>{const p=pend();p?abre(p.id):location.hash='repaso'};
$('mods').addEventListener('input',e=>{const [k,id,j]=e.target.id.split('-');if(k=='c')set(id,'c',{...(g(id,'c')||{}),[j]:e.target.checked});else set(id,k,k=='o'?e.target.checked:e.target.value)});
$('mods').addEventListener('click',e=>{const b=e.target.closest('[data-q]'),c=e.target.closest('[data-clr]');
 if(b){const [id,j,k]=b.dataset.q.split('|'),m=ETAPAS.find(x=>x.id==id);agenda(id+'|'+j,null);set(id,'q',{...(g(id,'q')||{}),[j]:+k});quiz(m);
  const f=$('q-'+id).children[j];(f.querySelector('button:not(:disabled)')||$('q-'+id).children[+j+1]?.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}
 if(c){const id=c.dataset.clr;set(id,'c',{});document.querySelectorAll(`[id^="c-${id}-"]`).forEach(x=>x.checked=false)}});

/* Repaso espaciado: cada acierto aleja la pregunta 1, 3, 7, 14 y 30 días. Un error la trae de vuelta. */
const DIAS=[1,3,7,14,30],TODAS=ETAPAS.flatMap(m=>m.q.map((q,j)=>m.id+'|'+j));
const hoy=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function due(){return TODAS.filter(k=>R.rep&&R.rep[k]&&R.rep[k].t<=hoy())}
// bien: null al verla en la ruta, true o false al repasar.
function agenda(k,bien){R.rep=R.rep||{};const x=R.rep[k];
 if(bien===null){if(!x)R.rep[k]={b:0,t:hoy()+1}}
 else if(bien){const b=x?x.b:0;R.rep[k]={b:Math.min(b+1,4),t:hoy()+DIAS[b]}}
 else R.rep[k]={b:0,t:hoy()};
 save()}
let cola=[],libre=false,buenas=0,total=0;
function inicio(){cola=[];const n=due().length,v=Object.keys(R.rep||{}).length;
 $('rp').innerHTML=`<h2>${n?`Tienes ${n} ${n==1?'pregunta':'preguntas'} para hoy`:v?'Estás al día':'Todavía no hay preguntas para repasar'}</h2><p>${n?'Responde de memoria, sin volver a la etapa.':v?'Vuelve mañana, o practica ahora con preguntas al azar.':'Las preguntas que respondas en la ruta aparecerán aquí al día siguiente. También puedes practicar al azar.'}</p><div class="row">${n?'<button class="main" id="rp1">Empezar repaso</button>':''}<button id="rp2">Practicar 10 al azar</button></div>`;
 if(n)$('rp1').onclick=()=>parte(due(),false);$('rp2').onclick=()=>parte(mezcla(TODAS).slice(0,10),true)}
function parte(ks,l){cola=mezcla(ks);libre=l;buenas=0;total=cola.length;sigue()}
function sigue(){if(!cola.length){$('rp').innerHTML=`<h2>Terminaste</h2><p>Acertaste ${buenas} de ${total} al primer intento.</p><div class="row"><button class="main" id="rpf">Volver al inicio</button></div>`;$('rpf').onclick=inicio;$('rpf').focus();return}
 const k=cola[0],[id,j]=k.split('|'),m=ETAPAS.find(x=>x.id==id),q=m.q[j],re=cola.vistas&&cola.vistas.has(k);
 $('rp').innerHTML=`<p class="note">${m.t}. ${cola.length==1?'Última pregunta':'Quedan '+cola.length}</p><fieldset class="qz"><p class="big">${q[0]}</p>${mezcla(q[1].map((x,i)=>i)).map(i=>`<button data-i="${i}">${q[1][i]}</button>`).join('')}</fieldset><div id="rpr" role="status"></div>`;
 $('rp').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const ok=+b.dataset.i===q[2];
  $('rp').querySelectorAll('[data-i]').forEach(x=>{x.disabled=true;if(+x.dataset.i===q[2])x.className='si';else if(x===b)x.className='no'});
  if(ok&&!re)buenas++;if(!ok||!libre)agenda(k,ok);
  cola.shift();if(!ok){(cola.vistas=cola.vistas||new Set()).add(k);cola.push(k)}
  $('rpr').innerHTML=`<p><b>${ok?'Correcto.':'No era esa.'}</b> ${q[3]}${ok?'':' Te la preguntaré de nuevo al final.'}</p><div class="row"><button class="main" id="rpn">Siguiente</button>${ok?'':'<button id="rpe">Abrir la etapa</button>'}</div>`;
  $('rpn').onclick=sigue;if(!ok)$('rpe').onclick=()=>abre(id);$('rpn').focus();kp()})}

/* Consulta */
$('lq').innerHTML=LECT.map((l,i)=>`<option value="${i}">${l[0]}</option>`).join('');
function lee(){const l=LECT[$('lq').value],t=$('lv').value.trim().replace(',','.'),v=Number(t);$('lu').textContent='Valor en '+l[1];
 const r=t===''?null:!isFinite(v)||v<0?['Escribe solo un número','Por ejemplo 12,6. Si el multímetro marca OL, no hay camino entre las puntas o está fuera de rango.']:(l[2].find(x=>v<=x[0])||l[2][l[2].length-1]).slice(1);
 $('lr').hidden=!r;if(r){$('lr').innerHTML='<strong></strong><p></p>';$('lr').children[0].textContent=r[0];$('lr').children[1].textContent=r[1]}}
$('lq').onchange=()=>{$('lv').value='';lee()};$('lv').oninput=lee;lee();
const nn=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function glos(){const q=nn($('gq').value.trim()),x=GLOS.filter(t=>nn(t.join(' ')).includes(q));$('gl').innerHTML=x.map(t=>`<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('')||'<div><dt>Sin resultados</dt><dd>Prueba con otra palabra.</dd></div>'}
$('gq').oninput=glos;glos();

/* Notas y respaldo */
$('copy').onclick=async()=>{const t='Mis notas de electromecánica\n\n'+(ETAPAS.map(m=>!(g(m.id,'m')||dud(m).length)?'':`${m.t}\nNotas: ${g(m.id,'m')||'sin notas'}\nDudas: ${dud(m).join(' / ')||'ninguna'}`).filter(Boolean).join('\n\n')||'Todavía no hay notas.');
 try{await navigator.clipboard.writeText(t);$('cp').textContent='Copiadas. Pégalas donde quieras guardarlas.'}catch(e){$('cpt').hidden=false;$('cpt').value=t;$('cpt').select();$('cp').textContent='Copia el texto de abajo.'}};
$('bk').onclick=()=>{const h=$('bkp').hidden;$('bkp').hidden=!h;if(h)$('bkt').value=JSON.stringify({R,P})};
$('bkr').onclick=()=>{try{const x=JSON.parse($('bkt').value);if(!x.R||typeof x.R!='object')throw 0;R=x.R;P=x.P&&x.P.r?x.P:{r:{}};save();try{localStorage.tutorAlt=JSON.stringify(P)}catch(e){}fill();score();$('cp').textContent='Avance restaurado.'}catch(e){$('cp').textContent='Ese código no es válido o está incompleto.'}};

/* Pestañas */
const TABS={ruta:'t1',simulador:'t2',repaso:'t3',consulta:'t4'};
function tab(s){for(const k in TABS){$(k=='simulador'?'simu':k).hidden=k!=s;$(TABS[k]).setAttribute('aria-pressed',k==s)}$('job').hidden=s!='simulador';if(s=='repaso'&&!cola.length)inicio()}
const go=()=>{const h=location.hash.slice(1);tab(TABS[h]?h:'ruta')};
for(const k in TABS)$(TABS[k]).onclick=()=>{location.hash=k;tab(k);scrollTo({top:0,behavior:'instant'})};
fill();const p0=pend();if(p0)$('e-'+p0.id).open=true;
addEventListener('hashchange',go);addEventListener('popstate',go);go();
}
