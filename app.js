const $ = id => document.getElementById(id);
const states = ['Por hacer', 'En curso', 'Completado'];
const classes = ['todo', 'doing', 'done'];
const localKey = 'kanban-academico-v1';
const defaultUrl = 'https://jguomzmhwrcswtpmpvsx.supabase.co';
const uid = () => crypto.randomUUID();
const participants = ['Camila Rojas', 'Diego Muñoz', 'Valentina Soto'];
const pymeTopics = [
  ['Preparar propuesta para una pyme','Estimar volúmenes de envío y preparar una propuesta comercial.'],
  ['Revisar tiempos de entrega','Comparar plazos de entrega de envíos pyme por zona.'],
  ['Organizar inducción de envíos','Preparar una guía de embalaje y rotulación para nuevos clientes.'],
  ['Dar seguimiento a cotizaciones','Registrar respuestas y próximos contactos de comercios interesados.'],
  ['Analizar reclamos de entrega','Agrupar motivos de reclamos y proponer mejoras de atención.'],
  ['Preparar campaña para comercios','Redactar una propuesta de difusión de servicios para pymes.'],
  ['Revisar indicadores de atención','Resumir tiempos de respuesta y consultas frecuentes.'],
  ['Coordinar retiro de paquetes','Organizar horarios de retiro para comercios de la simulación.'],
  ['Actualizar preguntas frecuentes','Preparar respuestas sobre modalidades y seguimiento de envíos.'],
  ['Evaluar oferta para emprendedores','Comparar necesidades de pequeños comercios según su volumen.'],
  ['Revisar incidencias de embalaje','Identificar problemas frecuentes y proponer recomendaciones.'],
  ['Preparar resumen semanal pyme','Consolidar avances comerciales y operativos del ejercicio.']
];
function shuffled(items) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [result[i],result[j]]=[result[j],result[i]]; }
  return result;
}
function randomTasks() {
  const people=shuffled(participants);
  return shuffled(pymeTopics).slice(0,9).map(([title,description],i)=>({
    id:uid(),title,description,assignee:people[i%3],status:states[Math.floor(i/3)],
    priority:shuffled(['Alta','Media','Baja'])[0],due:null
  }));
}
const examples = () => [
  {id:uid(),title:'Leer material de la clase',description:'Revisar los conceptos de IA aplicada.',status:states[0],priority:'Media',due:''},
  {id:uid(),title:'Preparar ejercicio práctico',description:'Organizar las notas del taller.',status:states[1],priority:'Alta',due:''},
  {id:uid(),title:'Revisar apuntes iniciales',description:'',status:states[2],priority:'Baja',due:''}
];
let tasks;
try { tasks = JSON.parse(localStorage.getItem(localKey)); } catch { tasks = null; }
if (!Array.isArray(tasks)) tasks = examples();
if (!localStorage.getItem('kanban-pyme-demo-v1')) {
  tasks.push(...randomTasks());
  localStorage.setItem('kanban-pyme-demo-v1','1');
}
let remote = null, editing = null, busy = false;
const saveLocal = () => localStorage.setItem(localKey, JSON.stringify(tasks));
const message = s => { $('notice').textContent = s; };
const el = (tag, cls, value) => { const n = document.createElement(tag); if(cls) n.className=cls; if(value !== undefined) n.textContent=value; return n; };
function render() {
  $('board').replaceChildren();
  const query = $('search').value.trim().toLocaleLowerCase();
  const priority = $('filter').value;
  const visible = tasks.filter(t => (!priority || t.priority === priority) && `${t.title} ${t.description} ${t.assignee ?? ''}`.toLocaleLowerCase().includes(query));
  states.forEach((state, i) => {
    const column = el('section', `column ${classes[i]}`);
    const items = visible.filter(t => t.status === state);
    const heading = el('h2'); heading.append(el('span','dot'), document.createTextNode(state), el('span','count',items.length));
    column.append(heading);
    column.addEventListener('dragover', e => { e.preventDefault(); column.classList.add('over'); });
    column.addEventListener('dragleave', e => { if (!column.contains(e.relatedTarget)) column.classList.remove('over'); });
    column.addEventListener('drop', async e => { e.preventDefault(); column.classList.remove('over'); const id=e.dataTransfer.getData('text/plain'); const task=tasks.find(t=>t.id===id); if(task && task.status!==state) await change({...task,status:state}); });
    if(!items.length) column.append(el('p','empty','Sin tareas visibles.'));
    items.forEach(t => {
      const card=el('article','card'); card.draggable=true;
      card.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',t.id));
      card.append(el('span',`badge ${t.priority}`,t.priority),el('h3','',t.title));
      if(t.description) card.append(el('p','',t.description));
      if(t.assignee) card.append(el('p','assignee',`Participante: ${t.assignee}`));
      const foot=el('footer'); foot.append(el('span','',t.due ? `Entrega: ${t.due}` : 'Sin fecha'));
      const edit=el('button','','Editar'); edit.onclick=()=>openEditor(t); foot.append(edit); card.append(foot); column.append(card);
    });
    const add=el('button','addColumn','＋ Agregar aquí'); add.onclick=()=>openEditor(null,state); column.append(add); $('board').append(column);
  });
  const done=tasks.filter(t=>t.status===states[2]).length;
  const percent=tasks.length ? Math.round(done/tasks.length*100) : 0;
  $('total').textContent=tasks.length; $('bar').style.width=`${percent}%`; $('percent').textContent=`${percent}% completado`;
  $('mode').textContent=remote ? 'Supabase conectado' : 'Guardado local';
}
function openEditor(task, state=states[0]) {
  editing=task?.id ?? null; $('editorTitle').textContent=task ? 'Editar tarea' : 'Nueva tarea';
  $('title').value=task?.title ?? ''; $('description').value=task?.description ?? '';
  $('status').value=task?.status ?? state; $('priority').value=task?.priority ?? 'Media'; $('due').value=task?.due ?? '';
  $('assignee').value=task?.assignee ?? '';
  $('delete').hidden=!task; $('editor').showModal();
}
async function request(config, suffix, options={}) {
  const res=await fetch(`${config.url}/rest/v1/academic_tasks${suffix}`, {...options,headers:{apikey:config.key,'Content-Type':'application/json',...options.headers}});
  if(!res.ok) throw new Error(`Supabase respondió ${res.status}. Revisa la tabla y la configuración del proyecto.`);
  return res;
}
async function fetchTasks(config) {
  const res=await fetch(`${config.url}/rest/v1/academic_tasks?select=*`,{headers:{apikey:config.key}});
  if(!res.ok) throw new Error(`No se pudo cargar la tabla (${res.status}).`);
  return await res.json();
}
async function change(task, remove=false) {
  if(busy) return false; busy=true;
  try {
    if(remote) {
      if(remove) await request(remote,`?id=eq.${task.id}`,{method:'DELETE'});
      else await request(remote,'?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(task)});
    }
    if(remove) tasks=tasks.filter(t=>t.id!==task.id);
    else { const index=tasks.findIndex(t=>t.id===task.id); if(index<0) tasks.push(task); else tasks[index]=task; }
    if(!remote) saveLocal(); render(); message(remove ? 'Tarea eliminada.' : 'Tarea guardada.'); return true;
  } catch(err) { message(err.message); return false; } finally { busy=false; }
}
states.forEach(s=>{ const o=el('option','',s); $('status').append(o); });
$('assignee').append(el('option','','Sin asignar')); $('assignee').firstChild.value='';
participants.forEach(name=>$('assignee').append(el('option','',name)));
$('random').onclick=async()=>{
  if(busy) return;
  const generated=randomTasks();
  for(const task of generated) {
    if(!await change(task)) { message('La generación se interrumpió. Revisa la conexión antes de continuar.'); return; }
  }
  message('Se agregaron 9 tareas de ejemplo para tres participantes.');
};
$('add').onclick=()=>openEditor(); $('cancel').onclick=()=>$('editor').close();
$('taskForm').onsubmit=async e=>{
  e.preventDefault(); const title=$('title').value.trim(); if(!title) return;
  const task={id:editing ?? uid(),title,description:$('description').value.trim(),status:$('status').value,priority:$('priority').value,due:$('due').value || null,assignee:$('assignee').value};
  if(await change(task)) $('editor').close();
};
$('delete').onclick=async()=>{ if(editing && confirm('¿Eliminar esta tarea?')) { if(await change({id:editing},true)) $('editor').close(); } };
$('search').oninput=render; $('filter').onchange=render;
$('settings').onclick=()=>{ $('url').value=remote?.url ?? defaultUrl; $('key').value=remote?.key ?? ''; $('connectionMessage').textContent=''; $('connection').showModal(); };
$('closeConnection').onclick=()=>$('connection').close();
$('connectionForm').onsubmit=async e=>{
  e.preventDefault(); const url=$('url').value.trim().replace(/\/$/,''); const key=$('key').value.trim();
  if(!key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) { $('connectionMessage').textContent='Indica una URL de proyecto Supabase y su clave pública.'; return; }
  $('connectionMessage').textContent='Conectando…';
  try { const loaded=await fetchTasks({url,key}); if(!Array.isArray(loaded)) throw new Error('Respuesta inesperada.'); remote={url,key}; tasks=loaded; render(); $('connection').close(); message('Tareas remotas cargadas.'); }
  catch(err) { $('connectionMessage').textContent=err.message; }
};
$('disconnect').onclick=()=>{ remote=null; try { tasks=JSON.parse(localStorage.getItem(localKey)) ?? examples(); } catch { tasks=examples(); } render(); $('connection').close(); message('Modo local activado.'); };
saveLocal(); render();
