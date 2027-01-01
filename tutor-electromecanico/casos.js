// Casos de vehículo completo: el técnico parte solo con los síntomas.
// T: pruebas [nombre, minutos]. D: diagnósticos posibles. ok: lectura normal de cada prueba.
// C: casos. a respuesta, s síntoma, r lecturas que cambian [valor, detalle, estado], con estado 'n' normal,
//    'i' no permite concluir, o nada si está fuera de lo normal. k pruebas que lo confirman,
//    o pruebas razonables que no se descuentan, e explicación, h pistas, z etapa que conviene repasar.
// Agrega casos nuevos al final de C: el avance se guarda por posición.
SIM.vehiculo={n:'Vehículo de 12 V',
T:{bateria:['Batería en reposo',2],arranque:['Batería al dar arranque',2],carga:['Voltaje de carga',3],correa:['Revisar correa y tensor',2],bmas:['Cable B+ y fusible',5],s50:['Señal en borne 50',5],caida:['Caída en cables y masa',6],sol:['Contactos del solenoide',6],fuga:['Consumo con todo apagado',15],probar:['Cargar la batería y probarla',30],bancoalt:['Desmontar y probar alternador',60],bancopart:['Desmontar y probar motor de partida',60]},
D:{bat:'Batería dañada',descarga:'Batería descargada, sin otra falla',fuga:'Consumo excesivo con el vehículo apagado',alt:'Falla en el alternador',correa:'Correa de accesorios',bmas:'Cable B+ o su fusible',part:'Falla en el motor de partida',masa:'Mala conexión en cables o masa de partida',senal:'No llega la señal de arranque',otro:'Batería, carga y partida están bien'},
ok:{bateria:['12,6 V','En reposo'],arranque:['10,6 V','El motor gira normal'],carga:['14,3 V','14,0 V con luces y ventilador'],correa:['Buen estado','Tensión correcta, sin ruido'],bmas:['0,1 V de caída','Fusible en buen estado'],s50:['10,4 V al dar arranque','La señal llega'],caida:['0,2 V en el positivo','0,1 V en la masa'],sol:['0,1 V entre los bornes gruesos','Los contactos cierran bien'],fuga:['0,03 A','Hasta unos 0,05 A suele ser normal'],probar:['12,6 V ya cargada','Mantiene 10,4 V en la prueba de carga'],bancoalt:['14,2 V y 88 A','Nominal 90 A. Rizado 0,1 V AC'],bancopart:['Gira con fuerza','Consumo normal. El bendix trabaja bien']},
C:[
{a:'bat',s:'«En las mañanas hace clic, clic, clic y bajan las luces. Con puente parte al tiro. La batería tiene cinco años.»',z:'bateria',
r:{bateria:['12,3 V','En reposo'],arranque:['7,8 V','Clics rápidos, casi no gira'],s50:['7,5 V al dar arranque','Llega, pero baja con la batería','i'],sol:['Lectura inestable','Los contactos abren y cierran','i'],probar:['12,5 V ya cargada','Cae a 8,1 V en la prueba de carga']},
k:['arranque','carga','probar'],o:['fuga'],e:'La batería se derrumba aunque esté cargada: ya no entrega corriente. El voltaje de carga es normal, así que el alternador queda descartado. Que arranque con puente apunta a la batería y no al motor de partida.',
h:['El puente reemplaza a una sola pieza. ¿Cuál?','Descargada y dañada no son lo mismo. ¿Qué prueba las separa?','Antes de culpar a la batería, revisa quién la recarga.']},
{a:'part',s:'«Suena un solo clac fuerte y no gira. Las luces no bajan. Con puente hace lo mismo.»',z:'diagpart',
r:{arranque:['12,3 V','Un clic y no gira'],carga:['No se puede medir','El motor no arranca','i'],s50:['11,8 V al dar arranque','La señal llega','n'],caida:['0 V en ambos lados','Casi no pasa corriente: esta lectura no descarta los cables','i'],sol:['11,7 V entre los bornes gruesos','No pasa corriente al motor'],bancopart:['El solenoide saca el piñón, pero no gira','Contactos quemados']},
k:['arranque','s50','sol'],o:['caida','bancopart'],e:'La batería casi no baja, así que no se está pidiendo corriente. La señal llega y el solenoide suena, pero casi todo el voltaje queda en sus contactos: no cierran. La falla está en el motor de partida.',
h:['Si el puente no cambia nada, ¿qué puedes descartar?','Las luces no bajan. ¿Está pasando mucha corriente o casi nada?']},
{a:'alt',s:'«Hoy no quiso partir, solo clics rápidos. Ayer se me prendió la luz roja de la batería en la carretera.»',z:'altpartes',
r:{bateria:['11,6 V','En reposo'],arranque:['7,0 V','Clics rápidos, no gira'],carga:['12,1 V, arrancado con puente','11,7 V con luces y ventilador'],s50:['6,8 V al dar arranque','Llega, pero baja con la batería','i'],sol:['Lectura inestable','Los contactos abren y cierran','i'],bancoalt:['12,2 V y 0 A','No carga']},
k:['carga','correa','bmas'],o:['bateria','arranque','probar','bancoalt'],e:'Los clics vienen de una batería descargada, pero ella es la víctima. Con el motor en marcha no sube el voltaje, y la correa y el cable B+ están bien: el alternador no carga. Si solo cambias la batería, el cliente vuelve en unos días.',
h:['La batería está baja. ¿Es la causa o la consecuencia?','¿Qué pasó el día anterior?','Antes de sacar el alternador, descarta lo que lo mueve y lo que lo conecta.']},
{a:'masa',s:'«Gira pesado, como sin fuerza, en frío y en caliente. Ya le puse batería nueva y sigue igual.»',z:'diagpart',
r:{arranque:['11,5 V','Gira muy lento'],caida:['0,2 V en el positivo','2,1 V en la masa']},
k:['arranque','caida'],o:['bateria','carga','s50','sol'],e:'La batería se mantiene alta mientras el motor gira lento: el voltaje se pierde en el camino. Los 2,1 V en la masa lo confirman. Limpia y aprieta el cable de masa y su apoyo, y vuelve a medir.',
h:['La batería nueva no cambió nada y casi no baja al arrancar.','El voltaje sale de la batería, pero no llega completo. ¿Cómo mides dónde se pierde?']},
{a:'fuga',s:'«Si lo uso todos los días no hay problema. Si lo dejo parado el fin de semana, el lunes no parte. Hace un mes le instalaron una radio.»',z:'bateria',
r:{bateria:['11,7 V','En reposo'],arranque:['7,9 V','Gira muy lento'],s50:['7,6 V al dar arranque','Llega, pero baja con la batería','i'],fuga:['0,62 A','Baja a 0,03 A al sacar el fusible de la radio']},
k:['carga','fuga'],o:['bateria','arranque','probar'],e:'El alternador carga bien, pero algo consume con el vehículo apagado. A 0,62 A se gastan cerca de 15 Ah por día. Al sacar el fusible de la radio el consumo se normaliza: ahí está la causa.',
h:['¿Qué cambia entre usarlo a diario y dejarlo parado?','Algo cambió hace un mes.']},
{a:'correa',s:'«Chilla al partir en las mañanas y la luz de batería parpadea cuando prendo las luces.»',z:'correa',
r:{bateria:['12,2 V','En reposo'],arranque:['10,0 V','Gira un poco lento','n'],carga:['13,1 V','12,3 V con luces y ventilador, y chilla'],correa:['Floja y cristalizada','Patina al aumentar el consumo']},
k:['carga','correa'],o:['bateria','bmas'],e:'Al encender las luces, el alternador exige más fuerza y la correa patina: gira lento y carga poco. Primero cambia la correa y revisa el tensor. Después mide otra vez la carga antes de sospechar del alternador.',
h:['El ruido y la falta de carga aparecen juntos.','¿Qué une al motor con el alternador?']},
{a:'senal',s:'«En P no pasa nada, ni un clic. A veces, si lo pongo en neutro, parte normal.»',z:'diagpart',
r:{arranque:['12,6 V en P','No baja nada, silencio total'],carga:['14,2 V, al lograr arrancar en neutro','13,9 V con luces y ventilador','n'],s50:['0 V en P','11,0 V en neutro, y ahí arranca'],caida:['0 V en ambos lados','No pasa corriente: esta lectura no descarta los cables','i'],sol:['12,6 V entre los bornes gruesos','Es normal: el solenoide no fue activado','i']},
k:['arranque','s50'],e:'En neutro funciona, así que batería, cables y motor de partida sirven. En P no llega la orden al borne 50. La sospecha principal es el inhibidor de marcha, su ajuste o su cableado.',
h:['Si en neutro parte normal, ¿qué piezas ya demostraron que funcionan?','¿Qué componente cambia según la posición de la palanca?']},
{a:'alt',s:'«Se me queman las ampolletas a cada rato y hay un olor fuerte, como a huevo podrido, cerca de la batería.»',z:'diodos',
r:{bateria:['13,1 V','En reposo, tibia y con olor'],carga:['16,3 V','15,9 V con luces y ventilador'],bancoalt:['16,4 V y 85 A','El voltaje sube con las revoluciones']},
k:['carga'],o:['bateria','bmas','bancoalt','probar'],e:'Sobre 16 V el sistema está sobrecargado: el alternador genera, pero el regulador no limita. Revisa el regulador y su referencia. El olor es gas de la batería: apaga el motor, ventila, evita chispas y revisa después si la batería quedó dañada.',
h:['¿Falta voltaje o sobra?','¿Quién decide cuánto voltaje entrega el alternador?']},
{a:'part',s:'«Al dar arranque se escucha un zumbido agudo, pero el motor no se mueve. Al tercer o cuarto intento engancha y parte.»',z:'partidabanco',
r:{arranque:['12,0 V','Zumba, el motor del auto no gira'],carga:['14,3 V, cuando logra arrancar','14,0 V con luces y ventilador','n'],bancopart:['El motor gira rápido','El bendix patina en ambos sentidos']},
k:['arranque','bancopart'],o:['s50','sol','caida'],e:'El motor de partida gira, por eso el zumbido, y la batería casi no baja porque gira sin carga. Lo que falla es la unión con el volante: el bendix patina. Al desmontar, revisa también los dientes del volante.',
h:['Zumba: entonces algo sí está girando.','Un motor que gira sin mover nada usa poca corriente. ¿Calza con la batería?']},
{a:'descarga',s:'«Anoche quedaron prendidas las luces y hoy no hace nada, apenas un clic débil. Antes andaba perfecto.»',z:'bateria',
r:{bateria:['10,8 V','En reposo'],arranque:['5,2 V','Un clic débil y se apaga el tablero'],carga:['14,4 V, arrancado con puente','13,9 V con luces y ventilador','n'],s50:['4,9 V al dar arranque','Llega, pero baja con la batería','i'],sol:['Lectura inestable','Los contactos no alcanzan a cerrar','i']},
k:['bateria','carga','probar'],o:['arranque','fuga'],e:'Hay una causa clara para la descarga. Una vez cargada, la batería pasa la prueba, y el alternador carga bien: no hay pieza que cambiar. Avisa al cliente que las descargas profundas le acortan la vida.',
h:['No todo vehículo que no arranca tiene una pieza mala.','¿Cómo compruebas que la batería se recuperó?']},
{a:'bmas',s:'«Me hicieron un puente y conectaron los cables al revés. Lo corrigieron y partió, pero quedó encendida la luz de batería.»',z:'montaalt',
r:{bateria:['12,1 V','En reposo'],arranque:['9,8 V','Gira un poco lento','n'],carga:['12,0 V en la batería','11,6 V con luces y ventilador'],bmas:['14,8 V en el alternador y 12,0 V en la batería','Fusible principal cortado']},
k:['carga','bmas'],o:['bateria','arranque','correa'],e:'El alternador genera, pero su corriente no llega a la batería: el fusible principal se cortó con los cables invertidos. Reemplázalo por uno igual y mide otra vez. Un puente invertido también puede dañar diodos y módulos, así que revisa el rizado y si quedaron otras fallas.',
h:['¿Qué protege al sistema cuando circula demasiada corriente?','Mide en los dos extremos del cable: en el alternador y en la batería.']},
{a:'part',s:'«Le cuesta girar, sobre todo con el motor caliente, y las luces bajan muchísimo. La batería la revisaron y está buena.»',z:'partidabanco',
r:{arranque:['8,9 V','Gira muy lento'],s50:['8,6 V al dar arranque','Llega','i'],caida:['0,4 V en el positivo','0,3 V en la masa','n'],bancopart:['Gira pesado','Consume mucho más de lo normal. El inducido roza']},
k:['arranque','probar','caida','bancopart'],o:['carga','sol'],e:'La batería pasa la prueba y los cables conducen bien, pero el voltaje cae igual: el motor de partida está pidiendo demasiada corriente. En banco se ve el roce. Un motor del auto muy duro de girar puede dar síntomas parecidos, por eso conviene probarlo afuera.',
h:['Un voltaje muy bajo al arrancar tiene dos explicaciones: la batería entrega poco o alguien pide demasiado.','No des por buena la batería solo porque lo dijeron. Compruébalo.']},
{a:'alt',s:'«Le cambié la batería hace dos semanas y otra vez amaneció muerta. La luz del tablero queda apenas encendida.»',z:'diodos',
r:{bateria:['11,8 V','En reposo'],arranque:['8,0 V','Gira muy lento'],s50:['7,7 V al dar arranque','Llega, pero baja con la batería','i'],carga:['13,2 V','12,4 V con luces y ventilador. Rizado 1,8 V AC'],fuga:['0,80 A','Baja a 0,03 A al desconectar el alternador'],bancoalt:['13,1 V y 36 A','Nominal 90 A. Rizado 1,9 V AC']},
k:['carga','correa','bmas'],o:['bateria','arranque','fuga','probar','bancoalt'],e:'La batería nueva sufre por dos lados: de día carga poco y de noche se descarga por el alternador. Un diodo en corto explica ambas cosas, además del rizado alto. La correa y el cable están bien, así que corresponde sacar el alternador.',
h:['Una batería nueva que muere en dos semanas rara vez es el origen.','Mira el rizado junto con el voltaje de carga.','¿Qué pieza del alternador puede descargar la batería de noche?']},
{a:'otro',s:'«Gira con fuerza, pero no enciende. Quiero que le cambien el motor de partida.»',z:'reales',
r:{carga:['No se puede medir','El motor no enciende','i']},
k:['arranque'],o:['bateria','s50','caida'],e:'El motor de partida ya hace su trabajo: girar el motor con fuerza y sin que la batería caiga demasiado. Cambiarlo no servirá. Hay que buscar en combustible, encendido, sensores o inmovilizador. Explícale al cliente lo que mediste.',
h:['¿Cuál es el único trabajo del motor de partida?','El cliente propone una solución, pero tú diagnosticas el síntoma.']}]};

// Casos nuevos de equipos sueltos.
Object.assign(SIM.alternador.D,{estator:'Estator con una fase cortada'});
SIM.alternador.C.push({a:'estator',s:'Carga algo sin consumo, pero al encender luces y ventilador se cae. Además, se escucha un zumbido eléctrico.',z:'rotor',
r:{banco:['13,2 V y 47 A','Nominal 90 A. Rizado 1,2 V AC'],estator:['Una fase sin continuidad','A masa: OL']},k:['banco','estator'],o:['diodos'],e:'Con una fase cortada, el alternador trabaja incompleto: entrega poca corriente y el rizado sube. Se parece a una falla de diodos, y por eso medirlos también es razonable. Aquí los seis están bien.',h:['Entrega corriente, pero mucho menos de lo nominal. ¿Qué parte trabaja en tres grupos?','Rizado alto: diodos o estator. Mide para separarlos.']});
Object.assign(SIM.partida.T,{inducido:['Desmontar y medir inducido',45]});
Object.assign(SIM.partida.D,{inducido:'Inducido a masa'});
Object.assign(SIM.partida.ok,{inducido:['Delgas a eje: OL','Colector parejo y limpio']});
SIM.partida.C.push({a:'inducido',s:'Gira muy lento, bajan mucho las luces y los cables se calientan. La batería ya se cargó y pasó la prueba de carga.',z:'partidabanco',
r:{bateria:['12,6 V en reposo','8,7 V al dar arranque'],caida:['0,4 V en el positivo','0,4 V en la masa','n'],inducido:['Una delga con continuidad al eje','Marca oscura en el colector']},k:['bateria','caida','inducido'],o:['s50','sol','carbones'],e:'La batería está buena y los cables conducen, pero el motor pide demasiada corriente. Parte de ella se escapa a masa por el inducido en vez de producir giro.',h:['Los cables calientes indican mucha corriente.','La corriente entra, pero no se convierte en fuerza. ¿Por dónde se escapa?']});
// Sin corriente no hay caída: esa lectura no descarta los cables.
for(const c of SIM.partida.C)if(['sol','senal','carbones'].includes(c.a))c.r.caida=['0 V en ambos lados','Casi no pasa corriente: esta lectura no descarta los cables','i'];

Object.assign(REPASA.alternador,{estator:'rotor'});Object.assign(REPASA.partida,{inducido:'partidabanco'});

// Para qué sirve cada prueba. Se muestra antes de elegirla.
const PARA={
vehiculo:{bateria:'Cuánta carga tiene',arranque:'Si aguanta el esfuerzo de arrancar',carga:'Si el alternador repone la batería',correa:'Si algo mueve bien al alternador',bmas:'Si la carga llega a la batería',s50:'Si llega la orden de la llave',caida:'Si se pierde voltaje en el camino',sol:'Si el solenoide deja pasar la corriente',fuga:'Si algo la descarga estando apagado',probar:'Si está dañada o solo descargada',bancoalt:'Confirma el alternador fuera del auto',bancopart:'Confirma el motor de partida fuera del auto'},
alternador:{banco:'Si el equipo completo carga',giro:'Si hay daño mecánico',carbones:'Si llega corriente al rotor',rotor:'Si puede crear campo magnético',estator:'Si las tres fases están completas',diodos:'Si convierten alterna en continua',regulador:'Si limita el voltaje'},
partida:{bateria:'Si entrega fuerza suficiente',s50:'Si llega la orden de la llave',caida:'Si se pierde voltaje en el camino',sol:'Si deja pasar la corriente',carbones:'Si alimentan al inducido',bendix:'Si transmite el giro al volante',inducido:'Si la corriente se escapa a masa'}};
