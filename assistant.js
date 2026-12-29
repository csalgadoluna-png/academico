(() => {
  const panel=$('assistantPanel'), log=$('chatLog'), status=$('voiceStatus');
  const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition;
  let voice=false, listening=false, speaking=false, pending=false, recognition=null, history=[];
  function bubble(role, content) {
    const node=el('div','chatBubble '+role,content);
    log.append(node); log.scrollTop=log.scrollHeight; return node;
  }
  function voiceUi(text='') {
    $('voiceStart').textContent=voice ? '■ Detener voz' : '🎙 Activar voz';
    status.textContent=text;
  }
  function stopVoice() {
    voice=false; if(recognition && listening) recognition.abort();
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking=false; voiceUi();
  }
  function listen() {
    if(!voice || listening || speaking || pending || panel.hidden) return;
    try { recognition.start(); } catch { voiceUi('No se pudo iniciar el micrófono.'); voice=false; voiceUi('No se pudo iniciar el micrófono.'); }
  }
  if(Recognition) {
    recognition=new Recognition(); recognition.lang='es-CL'; recognition.continuous=false; recognition.interimResults=false;
    recognition.onstart=()=>{listening=true; voiceUi('Escuchando…');};
    recognition.onresult=e=>{
      const transcript=Array.from(e.results).filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ').trim();
      if(transcript && !pending) send(transcript);
    };
    recognition.onerror=e=>{
      if(e.error==='aborted') return;
      if(e.error==='no-speech') return;
      voice=false; voiceUi('Micrófono no disponible. Revisa el permiso del navegador.');
    };
    recognition.onend=()=>{ listening=false; if(voice && !pending && !speaking) setTimeout(listen,350); };
  } else {
    $('voiceStart').disabled=true;
    status.textContent='Este navegador no admite dictado. Puedes escribir tu mensaje.';
  }
  function speak(text) {
    if(!('speechSynthesis' in window) || !$('speakReplies').checked) { if(voice) listen(); return; }
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang='es-CL';
    const voices=window.speechSynthesis.getVoices();
    const preferred=voices.find(v=>v.lang.toLowerCase()==='es-cl') || voices.find(v=>v.lang.toLowerCase().startsWith('es'));
    if(preferred) utterance.voice=preferred;
    speaking=true; voiceUi(voice ? 'Respondiendo…' : '');
    const finished=()=>{speaking=false; if(voice) listen(); else voiceUi();};
    utterance.onend=finished; utterance.onerror=finished;
    window.speechSynthesis.speak(utterance);
  }
  function actionButton(action, parent) {
    if(!action || !['create','move'].includes(action.type) || !states.includes(action.status)) return;
    const button=el('button','',action.type==='create' ? 'Crear: '+action.title : 'Mover a '+action.status+': '+(tasks.find(t=>t.id===action.id)?.title || 'tarea'));
    button.type='button';
    button.onclick=async()=>{
      let task;
      if(action.type==='move') {
        const existing=tasks.find(t=>t.id===action.id);
        if(!existing) { button.disabled=true; button.textContent='La tarea ya no existe'; return; }
        task={...existing,status:action.status};
      } else {
        if(!action.title?.trim()) return;
        task={id:uid(),title:action.title.trim().slice(0,100),description:String(action.description || '').slice(0,1000),
          status:action.status,priority:['Alta','Media','Baja'].includes(action.priority) ? action.priority : 'Media',
          assignee:participants.includes(action.assignee) ? action.assignee : '',due:null};
      }
      button.disabled=true;
      if(await change(task)) { button.textContent='Aplicado ✓'; }
      else { button.disabled=false; bubble('assistant','No pude aplicar el cambio. Revisa el estado del tablero.'); }
    };
    parent.append(button);
  }
  async function send(text) {
    if(pending || !text.trim()) return;
    text=text.trim().slice(0,2000);
    pending=true;
    if(listening) recognition.abort();
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking=false;
    bubble('user',text); history.push({role:'user',content:text});
    $('chatInput').value=''; $('chatInput').disabled=true;
    voiceUi('Consultando al asistente…');
    try {
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({history:history.slice(-20),tasks:tasks.map(({id,title,status,assignee,priority})=>({id,title,status,assignee,priority}))})});
      if(!response.headers.get('content-type')?.includes('application/json')) throw new Error('El servicio del asistente aún no está disponible. Revisa la publicación del servidor.');
      const result=await response.json();
      if(!response.ok) throw new Error(result.error || 'No se pudo obtener una respuesta.');
      if(typeof result.reply!=='string') throw new Error('La respuesta recibida no es válida.');
      history.push({role:'assistant',content:result.reply});
      const node=bubble('assistant',result.reply);
      if(Array.isArray(result.actions)) result.actions.slice(0,10).forEach(a=>actionButton(a,node));
      pending=false; voiceUi(); speak(result.reply);
    } catch(err) {
      bubble('assistant',err.message); history.pop(); voice=false; voiceUi();
    } finally { pending=false; $('chatInput').disabled=false; if(!voice && !panel.hidden) $('chatInput').focus(); }
  }
  $('assistantToggle').onclick=()=>{
    panel.hidden=!panel.hidden; $('assistantToggle').setAttribute('aria-expanded',String(!panel.hidden));
    if(!panel.hidden) { if(!log.children.length) bubble('assistant','¡Hola! Puedo resumir el tablero, ayudarte a priorizar o proponer crear y mover tareas. Escríbeme o activa la voz.'); $('chatInput').focus(); }
    else stopVoice();
  };
  $('assistantClose').onclick=()=>{ panel.hidden=true; $('assistantToggle').setAttribute('aria-expanded','false'); stopVoice(); $('assistantToggle').focus(); };
  $('voiceStart').onclick=()=>{
    if(voice) { stopVoice(); return; }
    if(!recognition) return;
    voice=true; listen();
  };
  $('chatForm').onsubmit=e=>{e.preventDefault(); send($('chatInput').value);};
})();
