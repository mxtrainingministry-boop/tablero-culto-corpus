// Tablero de preparación del culto · Misión Cristiana «Corpus Christi»
// Backend: Firebase (Auth correo/contraseña = NIP por ministerio + Firestore en tiempo real).
// Si firebase-config.js no está configurado, funciona en MODO LOCAL (solo este navegador).
import { firebaseConfig, DOMINIO } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
// Colecciones con prefijo para no mezclarse con otros datos del proyecto Firebase (p. ej. Praises Corpus)
const COL = { items: 'culto_items', val: 'culto_validaciones', fichas: 'culto_fichas', orden: 'culto_orden' };
const HOY = (() => { const d = new Date(); return ymd(d); })();

// ---------- Ministerios ----------
const ROLES = {
  pastoral:   { n: 'Pastoral',   p: 'Pst. Marcos',      d: 'Validación', c: '#1f5fae' },
  alabanza:   { n: 'Alabanza',   p: 'Osvaldo',          d: 'Cantos y ensayo', c: '#c2671b' },
  liturgia:   { n: 'Liturgia',   p: 'Geovanna',         d: 'Orden de culto', c: '#7a3fa0' },
  multimedia: { n: 'Multimedia', p: 'Isaí y Shalom',    d: 'Letras y diapositivas', c: '#1b8a5a' },
  redes:      { n: 'Redes',      p: 'Priscila',         d: 'Flyers y publicaciones', c: '#a5326b' },
};
const RK = Object.keys(ROLES);

// ---------- Utilidades de fecha ----------
function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function pd(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function add(s, n) { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DIASL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function fc(s) { const d = pd(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MES[d.getMonth()]; }
function fl(s) { const d = pd(s); return DIASL[d.getDay()] + ' ' + d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear(); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https:\/\/[^\s]+$/i.test(u || '') ? u : '';

// ---------- Cultos ----------
const SERIE_VEN = 'Serie «Ven» · Adviento y Navidad';
const SVC = [
  { id: '2026-12-13', hora: 'Horario habitual', oc: 'Adviento III · Gozo (vela rosa)', serie: SERIE_VEN, titulo: 'Ven, salta de alegría', texto: 'Lc 1:39-56',
    tema: 'El gozo verdadero nace cuando Dios mira nuestra pequeñez y nos da a su Hijo como Salvador.', topicos: 'gozo, alabanza, grandeza de Dios, santidad de su nombre, misericordia, humildad', pdp: true,
    nota: 'María como modelo de fe que adora a su Salvador; evitar imágenes devocionales o con aureola en diapositivas.',
    orden: [['Bienvenida y llamado a adorar', 'Sal 98:4-6', 'lit'], ['Canto de apertura', 'Gozo y celebración por la venida del Señor', 'canto'],
      ['Encendido de la vela', 'Tercera vela, rosa (Gozo) · Familia López Xool · lectura: Lc 2:10-11', 'lit'],
      ['Oración de confesión', 'Sal 51:10-12', 'lit'], ['Seguridad de perdón', 'Lc 1:77-78', 'lit'],
      ['Canto de adoración', 'Santidad y grandeza de Dios (Lc 1:49)', 'canto'],
      ['Lectura bíblica', 'Lc 1:39-56 · vv. 46-55 en lectura alternada', 'lit'], ['Canto antes del sermón', 'Misericordia de Dios con los humildes (Lc 1:50-53)', 'canto'],
      ['Sermón', 'Ven, salta de alegría · Lc 1:39-56', 'past'], ['Canto de respuesta y cierre', 'Anhelo de la venida de Cristo', 'canto'],
      ['Anuncios', 'Culto de Nochebuena: jue 24, 19:00 h', 'lit'], ['Bendición', 'Ro 15:13', 'past']] },
  { id: '2026-12-20', hora: 'Horario habitual', oc: 'Adviento IV · Amor (vela morada)', serie: SERIE_VEN, titulo: 'Ven, Dios con nosotros', texto: 'Mt 1:18-25',
    tema: 'En Jesús, Dios cumple su promesa: salva a su pueblo de sus pecados y viene a estar con él.', topicos: 'Emanuel, nombre de Jesús, salvación del pecado, amor de Dios, fidelidad, obediencia', pdp: true,
    nota: 'Último domingo de Adviento: cuatro velas encendidas y la central apagada. Anunciar Nochebuena (jue 24, 19:00 h).',
    orden: [['Bienvenida y llamado a adorar', '1 Jn 4:9-10', 'lit'], ['Canto de apertura', 'Dios entra en lo pequeño y cotidiano: Belén', 'canto'],
      ['Encendido de la vela', 'Cuarta vela, morada (Amor) · Familia Xool Cortés · lectura: Jn 3:16', 'lit'],
      ['Oración de confesión', 'Is 53:6', 'lit'], ['Seguridad de perdón', 'Mt 1:21', 'lit'],
      ['Canto de adoración', 'Emanuel, Dios con nosotros (Mt 1:23)', 'canto'],
      ['Lectura bíblica', 'Is 7:14 y Mt 1:18-25', 'lit'], ['Sermón', 'Ven, Dios con nosotros · Mt 1:18-25', 'past'],
      ['Canto de respuesta', 'Confianza y obediencia, como José (Mt 1:24)', 'canto'], ['Canto de cierre', 'Invitación a recibir al Salvador (Mt 1:21)', 'canto'],
      ['Anuncios', 'Nochebuena: jue 24, 19:00 h, instalaciones de Corpus', 'lit'], ['Bendición', '1 Ts 5:23-24', 'past']] },
  { id: '2026-12-24', hora: '19:00 h', oc: 'Nochebuena · vela de Cristo (blanca)', serie: SERIE_VEN, titulo: 'Ven a Belén: una buena noticia para todos', texto: 'Lc 2:1-20',
    tema: 'La buena noticia de Belén es para gente común: nos ha nacido un Salvador, que es Cristo el Señor.', topicos: 'nacimiento, buenas nuevas, gloria a Dios, paz, Salvador, adoración', pdp: false, especial: true,
    nota: 'Culto familiar breve (45-50 min) a la luz de las velas, pensado para invitados. Sin figura del Niño en diapositivas.',
    orden: [['Bienvenida y llamado a adorar (2 min)', 'Is 9:2, 6-7', 'lit'], ['Canto (4 min)', 'Invitación a venir y adorar', 'canto'],
      ['Encendido de la vela de Cristo (2 min)', 'Familia invitada 1 · lectura: Jn 1:14', 'lit'], ['Confesión y seguridad de perdón (3 min)', 'Ro 3:23 · Tit 3:4-5', 'lit'],
      ['Lectura participativa (5 min)', 'Lc 2:1-20 entre niños y adultos', 'lit'], ['Canto (4 min)', 'Gloria a Dios y paz en la tierra (Lc 2:13-14)', 'canto'],
      ['Obra juvenil (10 min)', 'Dos palomas y una promesa (Lc 2:22-38)', 'esp'], ['Sermón (10-12 min)', 'Ven a Belén · Lc 2:1-20', 'past'],
      ['Oración y llamado (3 min)', '', 'past'], ['Canto a la luz de las velas (4 min)', 'Paz y contemplación del Salvador (Lc 2:11)', 'canto'],
      ['Bendición (1 min)', '2 Co 9:15 y 2 Co 13:14', 'past']] },
  { id: '2026-12-27', hora: 'Horario habitual (confirmar)', oc: 'Domingo de Navidad', serie: SERIE_VEN, titulo: 'Venimos a adorarle', texto: 'Mt 2:1-12',
    tema: 'Ante el Rey que nació solo hay tres respuestas: indiferencia, rechazo o adoración rendida.', topicos: 'adoración, Cristo Rey, rendición, entrega, las naciones, postrarse', pdp: false,
    nota: 'Decir «los magos de oriente», no «los tres reyes». Sin grupos de Punto de Partida.',
    orden: [['Bienvenida y llamado a adorar', 'Sal 72:10-11', 'lit'], ['Canto de apertura', '«Venimos a adorarle» (Mt 2:2)', 'canto'],
      ['Corona: cinco velas', 'Familia por asignar · lectura: Is 60:1-3', 'lit'], ['Oración de confesión', 'Sal 139:23-24', 'lit'], ['Seguridad de perdón', 'Ef 2:13', 'lit'],
      ['Canto de adoración', 'Cristo Rey, Señor de las naciones', 'canto'], ['Lectura bíblica', 'Miq 5:2 y Mt 2:1-12', 'lit'],
      ['Sermón', 'Venimos a adorarle · Mt 2:1-12', 'past'], ['Canto de respuesta', 'Entrega y rendición: la mirra apunta a la cruz', 'canto'],
      ['Anuncios', 'Culto de Fin de año: jue 31, 20:00 h', 'lit'], ['Bendición', 'Jud 24-25', 'past']] },
  { id: '2026-12-31', hora: '20:00 h', oc: 'Fin de año · gratitud', serie: SERIE_VEN, titulo: 'Mis ojos han visto', texto: 'Lc 2:25-38',
    tema: 'Quien ha visto a Cristo puede cerrar el año en paz y comenzar el siguiente con gratitud y esperanza.', topicos: 'gratitud, fidelidad de Dios, paz, salvación, esperanza, nuevo comienzo', pdp: false, especial: true,
    nota: 'Testimonios pendientes por definir. Recordar la escena de Simeón y Ana de la obra de Nochebuena.',
    orden: [['Bienvenida y llamado a adorar', 'Sal 103:1-5', 'lit'], ['Canto de apertura', 'Bendecir a Dios por todos sus beneficios (Sal 103)', 'canto'],
      ['Corona: vela de Cristo', 'Familia por asignar · lectura: Jn 8:12', 'lit'], ['Oración de confesión', 'Sal 130:3-4', 'lit'], ['Seguridad de perdón', 'Lm 3:22-23', 'lit'],
      ['Lectura bíblica', 'Lc 2:25-38', 'lit'], ['Sermón', 'Mis ojos han visto · Lc 2:25-38', 'past'],
      ['Canto antes de los testimonios', 'Recordar y contar lo que Dios hizo en el año', 'canto'], ['Testimonios', 'Pendiente por definir', 'esp'],
      ['Canto de respuesta', 'Fidelidad de Dios que se renueva cada mañana', 'canto'], ['Oración de dedicación 2027', 'Por las familias de la Misión', 'past'],
      ['Canto de dedicación', 'Confianza en Dios para el año que comienza', 'canto'], ['Bendición', 'Nm 6:24-26', 'past']] },
  { id: '2027-01-03', hora: 'Horario habitual', oc: 'Inicio de año · regreso a la serie', serie: 'Serie «El Comienzo» · Marcos', titulo: 'Una autoridad nunca vista', texto: 'Mr 1:21-28',
    tema: '', topicos: 'autoridad de Cristo, poder de su Palabra, liberación', pdp: true, nota: 'Arranca el nuevo ciclo de Punto de Partida.' },
];
['2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31', '2027-02-07', '2027-02-14', '2027-02-21', '2027-02-28'].forEach(id =>
  SVC.push({ id, hora: 'Horario habitual', oc: 'Domingo', serie: 'Por definir (Reunión de Siervos)', titulo: '', texto: '', tema: '', topicos: '', pdp: true, nota: '' }));
SVC.forEach(s => { s.fecha = s.id; s.tipo = 'culto'; });

const ORDEN_GEN = [['Bienvenida y llamado a adorar', '', 'lit'], ['Canto de apertura', '', 'canto'], ['Oración de confesión', '', 'lit'], ['Seguridad de perdón', '', 'lit'],
  ['Canto de adoración', '', 'canto'], ['Lectura bíblica', '', 'lit'], ['Canto antes del sermón', '', 'canto'], ['Sermón', '', 'past'],
  ['Canto de respuesta y cierre', '', 'canto'], ['Ofrenda y anuncios', '', 'lit'], ['Bendición', '', 'past']];

// ---------- Plantilla de tareas ----------
// [clave, rol, tarea, detalle, desfase vs. culto, horario, link?, validable?, relacionadas]
const T = [
  ['ficha', 'pastoral', 'Ficha del sermón disponible', 'Título, texto, temática y tópicos (botón «Editar ficha»)', -7, '', true, false],
  ['inv', 'liturgia', 'Invitar a los participantes de la liturgia', 'Vela, lecturas, oraciones y demás momentos', -7, '', false, false],
  ['lecB', 'pastoral', 'Subir flyer base de la lección de discipulado', '', -6, '', true, false, null, 'pdp'],
  ['cantos', 'alabanza', 'Confirmar alabanzas (setlist)', 'Con base en la temática y los tópicos; enlace de Drive', -6, 'noche', true, true],
  ['valC', 'pastoral', 'Validar alabanzas y enviar sugerencias', '', -5, '', false, false, ['cantos']],
  ['lecP', 'redes', 'Publicar clase de discipulado (FB + IG)', 'Post 1080×1350 + historia', -5, 'noche', true, false, null, 'pdp'],
  ['diap', 'multimedia', 'Letras y diapositivas · subir a validación', 'Cantos validados, lecturas y llamado a adorar', -4, '', true, true],
  ['lit', 'liturgia', 'Orden de culto (liturgia) y envío a participantes', 'Capturar en la sección «Orden de culto final»', -4, '', true, true],
  ['flyB', 'pastoral', 'Subir flyer base de la predicación', '', -4, 'mañana', true, false],
  ['flyD', 'redes', 'Diseño de la invitación al culto (FB/IG)', '', -4, 'noche', false, false],
  ['valDL', 'pastoral', 'Validar diapositivas y orden de culto', 'Punto de control propuesto', -3, '', false, false, ['diap', 'lit']],
  ['conf', 'liturgia', 'Confirmar revisión de diapositivas y subir al grupo', '', -3, '', false, false],
  ['ensC', 'alabanza', 'Confirmar día de ensayo y avisar en el grupo', '', -3, '', false, false],
  ['flyP', 'redes', 'Publicar invitación al culto (FB + IG)', 'Post + historia; enlace a la publicación', -3, 'noche', true, true],
  ['ens', 'alabanza', 'Ensayo del ministerio de alabanza', 'Día que confirme Osvaldo (a más tardar)', -1, '', false, false],
];
// Ajustes por fechas especiales
const OVR = {
  '2026-12-13': { ficha: '2026-12-07' },
  '2026-12-20': { ficha: '2026-12-07' },
  '2026-12-24': { ficha: '2026-12-07', inv: '2026-12-13', cantos: '2026-12-14', valC: '2026-12-15', diap: '2026-12-16', lit: '2026-12-16', flyB: '2026-12-16', flyD: '2026-12-17', valDL: '2026-12-17', conf: '2026-12-17', ensC: '2026-12-17', flyP: '2026-12-21', ens: '2026-12-23',
    _n: { ens: 'Ensayo general con la obra juvenil', flyP: 'Lunes 21, después del culto del 20' } },
  '2026-12-27': { ficha: '2026-12-07', inv: '2026-12-20', cantos: '2026-12-21', valC: '2026-12-22', diap: '2026-12-23', lit: '2026-12-23', flyB: '2026-12-23', flyD: '2026-12-23', valDL: '2026-12-23', conf: '2026-12-23', ensC: '2026-12-23', flyP: '2026-12-24', ens: '2026-12-26',
    _n: { flyP: 'Programar en Meta Business Suite (Nochebuena)', conf: 'Adelantado al miércoles (jue 24 es Nochebuena)' } },
  '2026-12-31': { ficha: '2026-12-07', inv: '2026-12-20', cantos: '2026-12-21', valC: '2026-12-22', diap: '2026-12-23', lit: '2026-12-23', flyB: '2026-12-23', flyD: '2026-12-26', valDL: '2026-12-23', conf: '2026-12-23', ensC: '2026-12-28', flyP: '2026-12-28', ens: '2026-12-30',
    _n: { conf: 'Paquete doble con el 27', ens: 'Entre el lunes 28 y el miércoles 30' } },
  '2027-01-03': { flyB: '2026-12-30', flyD: '2026-12-30', valDL: '2026-12-30', conf: '2026-12-30', ensC: '2026-12-30', flyP: '2026-12-30', ens: '2027-01-02',
    _n: { conf: 'Adelantado al miércoles (jue 31 culto de Fin de año)', flyP: 'Miércoles 30 (jue 31 culto de Fin de año)' } },
  '2027-02-07': { _n: { cantos: 'Lunes 1 feb es festivo: puede enviarse el domingo 31 o el lunes por la noche' } },
};
const COMP = ['2026-12-14', '2026-12-28', '2027-01-11', '2027-01-25', '2027-02-08', '2027-02-22'];

const tid = (svc, rol, key) => svc + '~' + rol + '~' + key;
function buildTasks(s) {
  const o = OVR[s.id] || {}, n = o._n || {};
  const out = T.filter(t => t[9] !== 'pdp' || s.pdp).map(t => ({
    id: tid(s.id, t[1], t[0]), key: t[0], rol: t[1], label: t[2], det: n[t[0]] || t[3], date: o[t[0]] || add(s.id, t[4]),
    hor: t[5], link: t[6], val: t[7], rel: t[8] || null, svc: s.id }));
  if (!s.especial) COMP.filter(c => c >= add(s.id, -6) && c <= s.id).forEach(c =>
    out.push({ id: tid(s.id, 'redes', 'comp' + c.replace(/-/g, '')), key: 'comp', rol: 'redes', label: 'Compilado #SomosCorpus', det: 'Fotos de la quincena + mensaje e invitación', date: c, hor: '19:00 h', link: true, val: false, svc: s.id }));
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
SVC.forEach(s => s.tasks = buildTasks(s));

const SIERVOS = [['2026-12-26', 'enero 2027', 'Día posterior a Navidad: confirmar asistencia y horario (alternativa: sáb 2 ene).'], ['2027-01-30', 'febrero 2027', ''], ['2027-02-27', 'marzo 2027', '']]
  .map(([id, mes, nota]) => {
    const t = [['pastoral', 'Calendario de sermones de ' + mes, 'Fichas: título, texto, temática y tópicos', true],
      ['liturgia', 'Rol de participantes de liturgia de ' + mes, '', true], ['alabanza', 'Rol de alabanza y ensayos de ' + mes, '', true],
      ['multimedia', 'Plantillas y necesidades de diapositivas', '', true], ['redes', 'Calendario de publicaciones de ' + mes, 'Fechas especiales y compilados', true],
      ['pastoral', 'Minuta y acuerdos de la reunión', 'Evaluación del mes (avance por ministerio)', true]];
    return { id: 'S' + id, fecha: id, tipo: 'siervos', mes, nota, tasks: t.map((x, i) => ({ id: tid('S' + id, x[0], 'p' + i), rol: x[0], label: x[1], det: x[2], date: id, hor: '', link: x[3], val: false, svc: 'S' + id })) };
  });
const ALL = [...SVC, ...SIERVOS];
const TASK = {}; ALL.forEach(s => s.tasks.forEach(t => TASK[t.id] = t));

// ---------- Estado y almacenamiento ----------
const st = { items: {}, val: {}, fichas: {}, orden: {} };
let user = null; // rol autenticado
let viewRole = localStorage.getItem('culto_view') || 'todos';
let store; // { mode, set(col,id,patch), login(rol,nip), logout() }

const LKEY = 'corpus_culto_local_v1';
function localStore() {
  const saved = JSON.parse(localStorage.getItem(LKEY) || '{}');
  Object.assign(st, { items: {}, val: {}, fichas: {}, orden: {} }, saved);
  user = localStorage.getItem('culto_user') || null;
  return {
    mode: 'local',
    async set(col, id, patch) { st[col][id] = Object.assign({}, st[col][id], patch); localStorage.setItem(LKEY, JSON.stringify(st)); render(); },
    async login(rol) { user = rol; localStorage.setItem('culto_user', rol); return true; },
    async logout() { user = null; localStorage.removeItem('culto_user'); },
  };
}
async function fireStore() {
  const [{ initializeApp }, A, F] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app); const db = F.getFirestore(app);
  let unsubs = [];
  const listen = () => {
    unsubs.forEach(u => u()); unsubs = [];
    ['items', 'val', 'fichas', 'orden'].forEach(col => unsubs.push(F.onSnapshot(F.collection(db, COL[col]), snap => {
      snap.docChanges().forEach(ch => { if (ch.type === 'removed') delete st[col][ch.doc.id]; else st[col][ch.doc.id] = ch.doc.data(); });
      render();
    }, err => toast('Sin permiso de lectura: ' + err.code))));
  };
  A.onAuthStateChanged(auth, u => {
    user = u ? (u.email || '').split('@')[0] : null;
    if (user && !ROLES[user]) user = null;
    if (user) { if (viewRole === 'todos' || !localStorage.getItem('culto_view')) viewRole = user; listen(); }
    else { unsubs.forEach(x => x()); unsubs = []; st.items = {}; st.val = {}; st.fichas = {}; st.orden = {}; }
    render();
  });
  return {
    mode: 'firebase',
    async set(col, id, patch) {
      try { await F.setDoc(F.doc(db, COL[col], id), Object.assign({}, patch, { _por: user, _en: F.serverTimestamp() }), { merge: true }); }
      catch (e) { toast('No se guardó: ' + (e.code || e.message)); }
    },
    async login(rol, nip) {
      try { await A.signInWithEmailAndPassword(auth, rol + '@' + DOMINIO, nip); return true; }
      catch (e) { toast('NIP incorrecto o ministerio sin alta en Firebase'); return false; }
    },
    async logout() { await A.signOut(auth); },
  };
}

// ---------- Derivados ----------
const isDone = t => !!st.items[t.id]?.done;
const linkOf = t => st.items[t.id]?.link || '';
const valOf = t => st.val[t.id]?.v || '';
const late = t => !isDone(t) && t.date < HOY;
function ficha(s) { const f = st.fichas[s.id] || {}; return { titulo: f.titulo ?? s.titulo, texto: f.texto ?? s.texto, tema: f.tema ?? s.tema, topicos: f.topicos ?? s.topicos, serie: f.serie ?? s.serie }; }
const pct = ts => ts.length ? Math.round(100 * ts.filter(isDone).length / ts.length) : 0;
const canEdit = rol => user && (user === rol);

// ---------- Render ----------
function render() {
  renderAuth(); renderRoles(); renderKpis(); renderCal(); renderBoard(); renderOrden(); renderSiervos();
  document.getElementById('modenote').innerHTML = store.mode === 'firebase'
    ? '<b>En línea.</b> Los cambios se guardan en Firebase y todos los ven al instante.'
    : '<b>Modo local de prueba.</b> Firebase aún no está configurado (archivo firebase-config.js): las marcas se guardan solo en este navegador y el NIP no se valida.';
}
function renderAuth() {
  const el = document.getElementById('authbar');
  if (user) {
    el.innerHTML = `<span class="dot on"></span> Sesión: <b style="color:${ROLES[user].c}">${ROLES[user].n}</b> · ${ROLES[user].p} <button class="ghost sm" id="blogout">Cerrar sesión</button>`;
    el.querySelector('#blogout').onclick = async () => { await store.logout(); render(); };
  } else {
    el.innerHTML = `<span class="dot"></span> <select id="lrol">${RK.map(r => `<option value="${r}">${ROLES[r].n} · ${ROLES[r].p}</option>`).join('')}</select>
      <input id="lnip" type="password" inputmode="numeric" maxlength="12" placeholder="NIP" autocomplete="current-password"> <button id="blogin">Entrar</button>`;
    const go = async () => { const r = el.querySelector('#lrol').value, n = el.querySelector('#lnip').value.trim();
      if (store.mode === 'firebase' && n.length < 6) return toast('El NIP tiene 6 dígitos');
      if (await store.login(r, n)) { viewRole = r; localStorage.setItem('culto_view', r); render(); } };
    el.querySelector('#blogin').onclick = go; el.querySelector('#lnip').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
}
function renderRoles() {
  const el = document.getElementById('roles');
  const opts = [['todos', 'Todos los ministerios', '#14284b'], ...RK.map(r => [r, ROLES[r].n + ' · ' + ROLES[r].p, ROLES[r].c])];
  el.innerHTML = '<span class="lbl">Ver tareas de:</span>' + opts.map(([k, n, c]) => `<button class="rb ${viewRole === k ? 'act' : ''}" data-r="${k}" style="--rc:${c}">${esc(n)}</button>`).join('');
  el.querySelectorAll('.rb').forEach(b => b.onclick = () => { viewRole = b.dataset.r; localStorage.setItem('culto_view', viewRole); render(); });
}
function myTasks() { return ALL.flatMap(s => s.tasks).filter(t => viewRole === 'todos' || t.rol === viewRole); }
function renderKpis() {
  const ts = myTasks(), vt = ALL.flatMap(s => s.tasks).filter(t => t.val);
  const k = [['Tareas', ts.length], ['Realizadas', ts.filter(isDone).length], ['Vencidas', ts.filter(late).length],
    ['Por validar', vt.filter(t => linkOf(t) && valOf(t) !== 'ok').length], ['Validadas', vt.filter(t => valOf(t) === 'ok').length], ['Avance', pct(ts) + '%']];
  document.getElementById('kpis').innerHTML = k.map(([a, b], i) => `<div class="kpi ${i === 2 && b ? 'bad' : ''}"><b>${b}</b><span>${a}${i < 3 && viewRole !== 'todos' ? ' · ' + ROLES[viewRole].n : ''}</span></div>`).join('');
}
function bar(p, c) { return `<div class="bar"><i style="width:${p}%;background:${c || 'var(--gold)'}"></i></div>`; }
function renderCal() {
  document.getElementById('caltb').innerHTML = SVC.map(s => {
    const f = ficha(s), o = OVR[s.id], prep = s.tasks.find(t => t.key === 'cantos').date, p = pct(s.tasks);
    return `<tr class="${s.especial ? 'esp' : ''} ${s.id < HOY ? 'past' : ''}"><td><b>${fc(s.id)}</b><br><small>${esc(s.hora)}</small></td><td>${esc(s.oc)}<br><small>${esc(f.serie)}</small></td>
      <td>${f.titulo ? '<b>' + esc(f.titulo) + '</b>' : '<span class="mut">Por definir</span>'}</td><td>${esc(f.texto) || '<span class="mut">—</span>'}</td>
      <td>${f.tema ? esc(f.tema) + '<br>' : ''}<small>${esc(f.topicos) || '<span class="mut">Tópicos por definir</span>'}</small></td>
      <td><small>Semana del ${fc(prep)}${o && o.inv ? '<br><b>ajustada</b>' : ''}</small></td><td style="min-width:90px">${bar(p)}<small>${p}%</small></td></tr>`;
  }).join('');
}
function taskRow(t) {
  const d = isDone(t), lk = linkOf(t), v = valOf(t), obs = st.val[t.id]?.obs || '', R = ROLES[t.rol], ed = canEdit(t.rol);
  const vlab = { ok: 'Validado', obs: 'Con observaciones', '': 'Pendiente de validar' }[v];
  let rel = '';
  if (t.rel) rel = '<div class="rel">' + t.rel.map(k => { const r = ALL.find(s => s.id === t.svc).tasks.find(x => x.key === k); const l = safeUrl(linkOf(r)), vv = valOf(r);
    return `<span>${esc(ROLES[r.rol].n)}: ${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">abrir entregable</a>` : '<i class="mut">sin enlace aún</i>'} · <em class="v-${vv || 'pend'}">${{ ok: 'Validado', obs: 'Con observaciones', '': 'Pendiente' }[vv]}</em></span>`; }).join('') + '</div>';
  return `<div class="task ${d ? 'done' : ''} ${late(t) ? 'late' : ''}" data-id="${esc(t.id)}">
    <label class="ck"><input type="checkbox" ${d ? 'checked' : ''} ${ed ? '' : 'disabled'} data-a="done"><span></span></label>
    <div class="tw"><div class="tl"><span class="when">${fc(t.date)}${t.hor ? ' · ' + t.hor : ''}</span><span class="rc" style="background:${R.c}">${R.n}</span>${late(t) ? '<span class="lt">Vencida</span>' : ''}</div>
    <div class="tt">${esc(t.label)}</div>${t.det ? `<div class="td">${esc(t.det)}</div>` : ''}${rel}
    ${t.link ? `<div class="lk">${ed ? `<input type="url" placeholder="Pegar enlace de Drive (https://…)" value="${esc(lk)}" data-a="link">` : ''}${safeUrl(lk) ? `<a class="open" href="${esc(lk)}" target="_blank" rel="noopener">Abrir ↗</a>` : (ed ? '' : '<span class="mut">Sin enlace</span>')}</div>` : ''}
    ${t.val ? `<div class="vl">${user === 'pastoral' ? `<select data-a="val"><option value="">Pendiente de validar</option><option value="ok" ${v === 'ok' ? 'selected' : ''}>Validado</option><option value="obs" ${v === 'obs' ? 'selected' : ''}>Con observaciones</option></select><input data-a="obs" placeholder="Observaciones del Pastor" value="${esc(obs)}">`
      : `<em class="v-${v || 'pend'}">${vlab}</em>${obs ? ' · <span class="obs">' + esc(obs) + '</span>' : ''}`}</div>` : ''}
    ${st.items[t.id]?._por && d ? `<div class="by">Marcado por ${esc(ROLES[st.items[t.id]._por]?.n || '')}</div>` : ''}</div></div>`;
}
function svcHead(s) {
  if (s.tipo === 'siervos') return `<div class="sh"><div><h3>Reunión de Siervos · ${fl(s.fecha)}</h3><p>Planeación de ${esc(s.mes)}${s.nota ? ' · ' + esc(s.nota) : ''}</p></div><div class="pp">${bar(pct(s.tasks))}<small>${pct(s.tasks)}%</small></div></div>`;
  const f = ficha(s);
  return `<div class="sh"><div><h3>${fl(s.id)} · ${esc(s.hora)}${s.especial ? ' <span class="sp">Culto especial</span>' : ''}</h3>
    <p><b>${esc(f.titulo || 'Sermón por definir')}</b>${f.texto ? ' · ' + esc(f.texto) : ''} · ${esc(s.oc)}</p>
    ${f.tema ? `<p class="mut">${esc(f.tema)}</p>` : ''}${f.topicos ? `<p class="top">Tópicos: ${esc(f.topicos)}</p>` : ''}${s.nota ? `<p class="nt">${esc(s.nota)}</p>` : ''}
    ${user === 'pastoral' ? `<button class="ghost sm" data-ficha="${s.id}">Editar ficha</button>` : ''}</div>
    <div class="pp">${bar(pct(s.tasks))}<small>${pct(s.tasks)}%</small><div class="mini">${RK.map(r => { const x = s.tasks.filter(t => t.rol === r); return x.length ? `<span title="${ROLES[r].n}" style="--rc:${ROLES[r].c}">${ROLES[r].n.slice(0, 3)} ${pct(x)}%</span>` : ''; }).join('')}</div></div></div>`;
}
function filt(t) {
  const f = document.getElementById('fstate').value;
  if (viewRole !== 'todos' && t.rol !== viewRole && !(f === 'val')) return false;
  if (f === 'pend') return !isDone(t);
  if (f === 'done') return isDone(t);
  if (f === 'val') return t.val && valOf(t) !== 'ok';
  if (f === 'late') return late(t);
  return true;
}
function renderBoard() {
  const m = document.getElementById('fmonth').value, past = document.getElementById('fpast').checked;
  const list = ALL.filter(s => (!m || s.fecha.startsWith(m)) && (past || s.fecha >= HOY)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const html = list.map(s => { const ts = s.tasks.filter(filt); if (!ts.length) return '';
    return `<div class="card ${s.tipo}">${svcHead(s)}<div class="tasks">${ts.map(taskRow).join('')}</div></div>`; }).join('');
  document.getElementById('board').innerHTML = html || '<p class="mut">Sin tareas con este filtro.</p>';
}
function renderSiervos() {
  document.getElementById('siervos').innerHTML = SIERVOS.map(s => `<div class="card siervos">${svcHead(s)}<div class="tasks">${s.tasks.map(taskRow).join('')}</div></div>`).join('');
}
// ----- Orden de culto final -----
let oSel = null;
function renderOrden() {
  const sel = document.getElementById('osel');
  if (!oSel) oSel = (SVC.find(s => s.id >= HOY) || SVC[0]).id;
  sel.innerHTML = SVC.map(s => `<option value="${s.id}" ${s.id === oSel ? 'selected' : ''}>${fc(s.id)} · ${esc(ficha(s).titulo || 'Por definir')}</option>`).join('');
  const s = SVC.find(x => x.id === oSel), f = ficha(s), od = st.orden[s.id] || {};
  const base = s.orden || ORDEN_GEN;
  const extra = Number(od.extra || 0);
  const rows = base.map((r, i) => ({ i, m: r[0], d: r[1], t: r[2] }));
  for (let j = 0; j < extra; j++) rows.push({ i: base.length + j, m: '', d: '', t: 'lit', x: true });
  const L = user === 'liturgia', A = user === 'alabanza', M = user === 'multimedia', P = user === 'pastoral';
  const resp = { lit: 'Liturgia', canto: 'Alabanza', past: 'Pastoral', esp: 'Liturgia' };
  const tbody = rows.map(r => {
    const g = k => od['r' + r.i + '_' + k];
    const mom = g('m') ?? r.m, det = g('d') ?? r.d, part = g('p') || '', canto = g('c') || '', dz = !!g('z');
    return `<tr class="t-${r.t}"><td>${r.i + 1}</td>
      <td>${L && r.x ? `<input data-o="r${r.i}_m" value="${esc(mom)}" placeholder="Momento">` : `<b>${esc(mom)}</b>`}<br><small class="mut">${resp[r.t]}</small></td>
      <td data-l="Detalle">${L ? `<input data-o="r${r.i}_d" value="${esc(det)}">` : esc(det)}${r.t === 'canto' ? `<div class="cn">${A ? `<input data-o="r${r.i}_c" value="${esc(canto)}" placeholder="Canto(s) confirmado(s)">` : (canto ? '♪ ' + esc(canto) : '<span class="mut">♪ Canto por confirmar</span>')}</div>` : ''}</td>
      <td data-l="Participante">${L ? `<input data-o="r${r.i}_p" value="${esc(part)}" placeholder="Participante">` : (esc(part) || (r.t === 'past' ? 'Pst. Marcos' : '<span class="mut">Por asignar</span>'))}</td>
      <td class="c" data-l="Diapositiva lista"><label class="ck sm"><input type="checkbox" data-o="r${r.i}_z" ${dz ? 'checked' : ''} ${M ? '' : 'disabled'}><span></span></label></td></tr>`;
  }).join('');
  const listos = rows.filter(r => od['r' + r.i + '_z']).length, cantos = rows.filter(r => r.t === 'canto'), cc = cantos.filter(r => od['r' + r.i + '_c']).length;
  const asign = rows.filter(r => r.t !== 'past' && r.t !== 'canto'), pa = asign.filter(r => od['r' + r.i + '_p']).length;
  const v = od.val || '';
  document.getElementById('orden').innerHTML = `
    <div class="ohead"><div><h3>${fl(s.id)} · ${esc(s.hora)}</h3><p><b>${esc(f.titulo || 'Sermón por definir')}</b>${f.texto ? ' · ' + esc(f.texto) : ''} · ${esc(s.oc)}</p>${f.topicos ? `<p class="top">Tópicos: ${esc(f.topicos)}</p>` : ''}</div>
      <div class="ostat"><span>Orden de culto: ${P ? `<select data-o="val"><option value="">En preparación</option><option value="obs" ${v === 'obs' ? 'selected' : ''}>Con observaciones</option><option value="ok" ${v === 'ok' ? 'selected' : ''}>Validado por Pastoral</option></select>` : `<em class="v-${v || 'pend'}">${{ ok: 'Validado por Pastoral', obs: 'Con observaciones', '': 'En preparación' }[v]}</em>`}</span></div></div>
    <div class="mkpi"><div><b>${pa}/${asign.length}</b><span>Participantes asignados</span></div><div><b>${cc}/${cantos.length}</b><span>Cantos confirmados</span></div><div><b>${listos}/${rows.length}</b><span>Diapositivas listas</span></div><div><b>${pct(s.tasks)}%</b><span>Avance de tareas</span></div></div>
    <div class="mrol">${RK.map(r => { const x = s.tasks.filter(t => t.rol === r); return `<div><span style="color:${ROLES[r].c}"><b>${ROLES[r].n}</b> · ${ROLES[r].p}</span>${bar(pct(x), ROLES[r].c)}<small>${x.filter(isDone).length}/${x.length} tareas</small></div>`; }).join('')}</div>
    <div class="tablewrap"><table class="otab"><thead><tr><th>#</th><th>Momento</th><th>Detalle · texto · canto</th><th>Participante</th><th>Diapositiva lista</th></tr></thead><tbody>${tbody}</tbody></table></div>
    ${L ? `<div class="controls"><button class="ghost sm" data-o="addrow">+ Agregar momento</button></div>` : ''}`;
}

// ---------- Eventos ----------
document.addEventListener('change', e => {
  const el = e.target, row = el.closest('.task');
  if (row && el.dataset.a) {
    const id = row.dataset.id, a = el.dataset.a;
    if (a === 'done') store.set('items', id, { done: el.checked });
    if (a === 'link') { const u = el.value.trim(); if (u && !safeUrl(u)) { toast('El enlace debe iniciar con https://'); return; } store.set('items', id, { link: u }); }
    if (a === 'val') store.set('val', id, { v: el.value });
    if (a === 'obs') store.set('val', id, { obs: el.value.trim() });
    return;
  }
  if (el.dataset.o) { const k = el.dataset.o; store.set('orden', oSel, { [k]: el.type === 'checkbox' ? el.checked : el.value.trim() }); return; }
  if (el.id === 'osel') { oSel = el.value; renderOrden(); return; }
  if (['fstate', 'fmonth', 'fpast'].includes(el.id)) renderBoard();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ficha]');
  if (b) return editFicha(b.dataset.ficha);
  if (e.target.dataset?.o === 'addrow') { const od = st.orden[oSel] || {}; store.set('orden', oSel, { extra: Number(od.extra || 0) + 1 }); }
});
function editFicha(id) {
  const s = SVC.find(x => x.id === id), f = ficha(s);
  const dlg = document.getElementById('dlg');
  dlg.innerHTML = `<form method="dialog"><h3>Ficha del sermón · ${fl(id)}</h3>
    ${[['serie', 'Serie'], ['titulo', 'Título del sermón'], ['texto', 'Texto bíblico'], ['tema', 'Temática / idea central'], ['topicos', 'Tópicos (separados por coma)']]
      .map(([k, l]) => `<label>${l}<${k === 'tema' ? 'textarea' : 'input'} name="${k}" ${k === 'tema' ? '' : `value="${esc(f[k])}"`}>${k === 'tema' ? esc(f[k]) + '</textarea>' : ''}</label>`).join('')}
    <div class="controls"><button value="ok">Guardar</button><button class="ghost" value="cancel">Cancelar</button></div></form>`;
  dlg.showModal();
  dlg.onclose = () => { if (dlg.returnValue !== 'ok') return; const fd = new FormData(dlg.querySelector('form')); const p = {}; for (const [k, v] of fd) p[k] = String(v).trim(); store.set('fichas', id, p); };
}
document.getElementById('bprn').onclick = () => window.print();
document.getElementById('bwa').onclick = async () => {
  const r = viewRole === 'todos' ? null : viewRole;
  const next = SVC.filter(s => s.id >= HOY).slice(0, 2);
  let txt = `*Preparación del culto · ${r ? ROLES[r].n + ' (' + ROLES[r].p + ')' : 'Todos los ministerios'}*\n`;
  next.forEach(s => { const f = ficha(s); txt += `\n*${fl(s.id)}* · ${f.titulo || 'Sermón por definir'}\n`;
    s.tasks.filter(t => !r || t.rol === r).forEach(t => { txt += `${isDone(t) ? '✅' : (late(t) ? '⚠️' : '⬜')} ${fc(t.date)} · ${t.label}${!r ? ' (' + ROLES[t.rol].n + ')' : ''}${safeUrl(linkOf(t)) ? '\n   ' + linkOf(t) : ''}\n`; }); });
  try { await navigator.clipboard.writeText(txt); toast('Avance copiado: pégalo en el grupo de WhatsApp'); } catch { prompt('Copia el texto:', txt); }
};
document.getElementById('bcsv').onclick = () => {
  const rows = [['Fecha culto', 'Sermón', 'Fecha tarea', 'Ministerio', 'Responsable', 'Tarea', 'Hecho', 'Enlace', 'Validación', 'Observaciones']];
  ALL.forEach(s => s.tasks.forEach(t => rows.push([s.fecha, s.tipo === 'siervos' ? 'Reunión de Siervos' : ficha(s).titulo, t.date, ROLES[t.rol].n, ROLES[t.rol].p, t.label, isDone(t) ? 'Sí' : 'No', linkOf(t), t.val ? ({ ok: 'Validado', obs: 'Con observaciones' }[valOf(t)] || 'Pendiente') : '', st.val[t.id]?.obs || ''])));
  const csv = '﻿' + rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'Reporte_Preparacion_Culto_' + HOY + '.csv'; a.click();
};
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 3200); }

// ---------- Arranque ----------
const configured = firebaseConfig && firebaseConfig.apiKey && !/PEGAR/.test(firebaseConfig.apiKey);
(async () => {
  try { store = configured ? await fireStore() : localStore(); }
  catch (e) { console.error(e); store = localStore(); toast('No se pudo conectar con Firebase; modo local'); }
  render();
})();
