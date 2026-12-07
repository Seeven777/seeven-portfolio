/* SEE7VEN portfolio v4 — room + desktop OS format, SEE7VEN content */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const statusEl=$('#statusBar');
function say(t){statusEl.textContent=t;}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* ---------- i18n ---------- */
const I18N={
 pt:{skip:'Ir para o computador',power:'Ligar o computador',welcomeSub:'diretor criativo & designer',askName:'Como você se chama?',enter:'Entrar',enterAnon:'entrar sem dizer o nome',welcomeNote:'O computador liga, inicializa o SEE7VEN OS e abre o desktop.',phoneMsg:'Quer falar comigo? Meus contatos estão no computador.',seeContacts:'Ver contatos',mugMsg:'Estou preparando produtos com as minhas ilustrações. Logo, logo eles chegam por aqui!',skipBoot:'Pular →',startPrograms:'PROGRAMAS',startWork:'MEU TRABALHO',start:'Iniciar',backRoom:'Voltar para a sala',room:'Bem-vindo ao estúdio SEE7VEN.'},
 en:{skip:'Go to the computer',power:'Turn on the computer',welcomeSub:'creative director & designer',askName:"What's your name?",enter:'Enter',enterAnon:'enter without a name',welcomeNote:'The computer boots SEE7VEN OS and opens the desktop.',phoneMsg:'Want to talk? My contacts are on the computer.',seeContacts:'See contacts',mugMsg:'I am preparing products with my illustrations. Coming soon!',skipBoot:'Skip →',startPrograms:'PROGRAMS',startWork:'MY WORK',start:'Start',backRoom:'Back to the room',room:'Welcome to the SEE7VEN studio.'}};
let lang='pt';
function applyLang(){
  $$('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(I18N[lang][k])el.textContent=I18N[lang][k];});
  $('#langBtn').textContent='🌐 '+lang.toUpperCase();
  document.documentElement.lang=lang==='pt'?'pt-BR':'en';
  say(I18N[lang].room);
}
$('#langBtn').addEventListener('click',()=>{lang=lang==='pt'?'en':'pt';applyLang();});

/* ---------- real clock ---------- */
function tickClock(){
  const d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
  $('#clockHour').style.transform=`rotate(${(h%12)*30+m*0.5}deg)`;
  $('#clockMinute').style.transform=`rotate(${m*6+s*0.1}deg)`;
  $('#clockSecond').style.transform=`rotate(${s*6}deg)`;
  const p=n=>String(n).padStart(2,'0');
  $('#clockDigital').textContent=`${p(h)}:${p(m)}:${p(s)}`;
  $('#taskClock').textContent=`${p(h)}:${p(m)}`;
}
setInterval(tickClock,1000);tickClock();

/* ---------- room hotspots ---------- */
let visitorName='';
const NEON=['verde','laranja','rosa','azul'],LAMP=['branca','amarela','azul','roxa'],LAVA=['laranja','azul','roxa','verde'];
let neonI=0,lampI=0,lavaI=0;
function cycle(arr,i){return (i+1)%arr.length;}
const stage=$('#stage');
const neonHex=['#8cff00','#8cff00','#35e7ff','#c77dff','#000000'];
const lampHex=['#d7ffad','#fff4cc','#9fe7ff','#d9b7ff','#000000'];
const lavaHex=['#8cff00','#28d8ff','#a98aff','#ff9d35'];
function applyRoomLights(){
  stage.style.setProperty('--neon-color',neonHex[neonI]);
  stage.style.setProperty('--lamp-color',lampHex[lampI]);
  stage.style.setProperty('--lava-color',lavaHex[lavaI]);
  stage.classList.toggle('lamp-off',lampI===4);
  stage.classList.toggle('neon-off',neonI===4);
}
 
/* Interações ambientais: áudio sintetizado, cursor e parallax suave. */

function initRoomDust(){
  const canvas=$('#roomDust');if(!canvas||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  let w=0,h=0,dpr=1,particles=[];
  const resize=()=>{const r=stage.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);w=r.width;h=r.height;canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:Math.max(22,Math.round(w/34))},()=>({x:Math.random()*w,y:Math.random()*h,r:.35+Math.random()*1.15,v:.08+Math.random()*.24,a:.12+Math.random()*.24,p:Math.random()*6.28}));};
  resize();window.addEventListener('resize',resize,{passive:true});
  let raf=0;
  const draw=()=>{ctx.clearRect(0,0,w,h);for(const p of particles){p.y-=p.v;p.x+=Math.sin(p.p+=.008)*.13;if(p.y<-4){p.y=h+4;p.x=Math.random()*w;}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(220,255,190,'+p.a+')';ctx.fill();}raf=requestAnimationFrame(draw);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);}else if(!raf)draw();});
  draw();
}

let audioContext=null;
function playRoomSound(kind='click'){
  if(!soundOn)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    audioContext=audioContext||new AC();
    if(audioContext.state==='suspended')audioContext.resume();
    const now=audioContext.currentTime;
    const presets={click:[720,.045,'sine',.025],key:[420,.035,'triangle',.018],power:[110,.32,'sawtooth',.035],success:[880,.18,'sine',.035],switch:[560,.11,'triangle',.03]};
    const [freq,duration,wave,volume]=presets[kind]||presets.click;
    const osc=audioContext.createOscillator(),gain=audioContext.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(freq,now);
    if(kind==='power')osc.frequency.exponentialRampToValueAtTime(48,now+duration);
    if(kind==='success')osc.frequency.setValueAtTime(1174,now+.08);
    gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.02);
  }catch(e){}
}
(function initRoomMotion(){
  const aura=$('#cursorAura'),dot=$('#cursorDot'),img=$('#roomImg');
  let frame=0,lastX=0,lastY=0;
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const nx=(x/r.width-.5),ny=(y/r.height-.5);
    lastX=x;lastY=y;
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      stage.style.setProperty('--pointer-x',(nx*5).toFixed(2)+'px');
      stage.style.setProperty('--pointer-y',(ny*4).toFixed(2)+'px');
      if(aura){aura.style.transform=`translate3d(${lastX}px,${lastY}px,0) translate(-50%,-50%)`;dot.style.transform=`translate3d(${lastX}px,${lastY}px,0) translate(-50%,-50%)`;}
    });
  });
  stage.addEventListener('pointerleave',()=>{
    stage.style.setProperty('--pointer-x','0px');stage.style.setProperty('--pointer-y','0px');
    aura?.classList.remove('visible');dot?.classList.remove('visible');
  });
  stage.addEventListener('pointerenter',()=>{aura?.classList.add('visible');dot?.classList.add('visible');});
  initRoomDust();
  $$('.hotspot').forEach(b=>{
    b.addEventListener('pointerenter',()=>{stage.classList.add('object-hover');playRoomSound('key');});
    b.addEventListener('pointerleave',()=>stage.classList.remove('object-hover'));
    b.addEventListener('focus',()=>stage.classList.add('object-hover'));
    b.addEventListener('blur',()=>stage.classList.remove('object-hover'));
  });
  const physicalKeys=$('#physicalKeyboard .physical-key');
  const keyMap={
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map(k=>[k,k])),
    ' ':'SPACE','SPACE':'SPACE','BACKSPACE':'BACKSPACE','ENTER':'ENTER',
    'SHIFT':'SHIFT','SHIFTLEFT':'SHIFT','SHIFTRIGHT':'SHIFT'
  };
  const pressedKeys=new Set();
  function setKeyVisual(key,pressed){
    const normalized=keyMap[key]||key;
    const aliases=normalized==='BACKSPACE'?['BACKSPACE']:normalized==='ENTER'?['ENTER']:[normalized];
    const button=physicalKeys.find(el=>aliases.includes(el.dataset.key));
    if(!button)return;
    button.classList.toggle('is-pressed',pressed);
    button.setAttribute('aria-pressed',String(pressed));
  }
  function releaseAllKeys(){
    pressedKeys.forEach(key=>setKeyVisual(key,false));
    pressedKeys.clear();
  }
  window.addEventListener('keydown',e=>{
    const code=e.code||'';
    const key=keyMap[code]||keyMap[e.key.toUpperCase()]||keyMap[e.key]||null;
    if(!key)return;
    if(!pressedKeys.has(key)){
      pressedKeys.add(key);
      setKeyVisual(key,true);
      if(key!=='SHIFT')playRoomSound('key');
    }
  });
  window.addEventListener('keyup',e=>{
    const code=e.code||'';
    const key=keyMap[code]||keyMap[e.key.toUpperCase()]||keyMap[e.key]||null;
    if(!key)return;
    pressedKeys.delete(key);
    setKeyVisual(key,false);
  });
  window.addEventListener('blur',releaseAllKeys);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAllKeys();});
})();

$$('.hotspot').forEach(b=>b.addEventListener('click',()=>{
  const a=b.dataset.action;
  $('#roomHint')?.classList.add('hint-hidden');
  b.classList.remove('object-clicked');void b.offsetWidth;b.classList.add('object-clicked');
  playRoomSound('click');
  if(a==='cat'){$('#catBalloon').hidden=false;stage.classList.add('cat-petted');playRoomSound('success');say('O mascote está feliz com a visita.');setTimeout(()=>{$('#catBalloon').hidden=true;stage.classList.remove('cat-petted');},2600);}
  else if(a==='neon'){neonI=(neonI+1)%5;applyRoomLights();playRoomSound('switch');say(neonI===4?'Neon desligado.':'Neon: '+NEON[neonI]+'.');}
  else if(a==='lamp'){lampI=(lampI+1)%5;applyRoomLights();stage.classList.remove('lamp-tapped');void stage.offsetWidth;stage.classList.add('lamp-tapped');playRoomSound('switch');say(lampI===4?'Luminária desligada.':'Luminária: '+LAMP[lampI]+'.');}
  else if(a==='lava'){lavaI=cycle(LAVA,lavaI);applyRoomLights();$('#lavaFX').classList.toggle('fast');playRoomSound('switch');say('A luminária de lava mudou de cor.');}
  else if(a==='mouse'){stage.classList.remove('mouse-ripple');void stage.offsetWidth;stage.classList.add('mouse-ripple');playRoomSound('click');say('Clique do mouse. O estúdio está ativo.');}
  else if(a==='monitor'){stage.classList.toggle('monitor-dim');playRoomSound('switch');say('Brilho do monitor ajustado.');}
  else if(a==='phone'){$('#phoneBalloon').hidden=false;say('1 mensagem no telefone.');}
  else if(a==='mug'){$('#mugNotice').hidden=false;say('Caneca da SEE7VEN.');}
  else if(a==='mural'){openDesktop();openApp('gallery');}
  else if(a==='games'){openDesktop();openApp('games');}
  else if(a==='notes'){openDesktop();openApp('notes');}
  else if(a==='music'){stage.classList.add('music-active');openDesktop();openApp('music');const play=$('#windows [data-app="music"] #musicPlay');if(play&&play.textContent.includes('Tocar'))play.click();}
  else if(a==='plants'){stage.classList.toggle('plants-sway');playRoomSound('success');say('As plantas do estúdio estão crescendo bem.');}
  else if(a==='webcam'){openDesktop();openApp('webcam');}
}));
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>{$('#'+b.dataset.close).hidden=true;}));
/* Teclado físico: as teclas ficam alinhadas sobre a ilustração e digitam no campo ativo. */
(function initPhysicalKeyboard(){
  const root=$('#physicalKeyboard');
  const rows=[['1','2','3','4','5','6','7','8','9','0'],['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L'],['⇧','Z','X','C','V','B','N','M','⌫','↵']];
  rows.forEach((row,ri)=>{
    const line=document.createElement('div');line.className='key-row row-'+ri;
    row.forEach(key=>{
      const b=document.createElement('button');b.type='button';b.className='physical-key';b.textContent=key;b.dataset.key=key==='↵'?'ENTER':key==='⌫'?'BACKSPACE':key;b.setAttribute('aria-label',key==='⌫'?'Apagar':key==='↵'?'Enter':key);
      b.addEventListener('click',()=>{
        b.classList.add('is-pressed');b.setAttribute('aria-pressed','true');setTimeout(()=>{b.classList.remove('is-pressed');b.setAttribute('aria-pressed','false');},130);
        playRoomSound('key');
        const target=document.activeElement;
        const input=target&&(/^(INPUT|TEXTAREA)$/.test(target.tagName))?target:($('#welcomeWin').hidden?null:$('#visitorName'));
        if(key==='↵'){
          if(input=== $('#visitorName'))enterPC();
          else if(input){input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));}
          else say('Enter: selecione um campo ou abra um aplicativo.');
          return;
        }
        if(!input){say('O teclado está pronto. Ligue o computador para digitar.');return;}
        if(key==='⌫'){input.value=input.value.slice(0,-1);}
        else if(key!=='⇧'){input.value=(input.value+key.toLowerCase()).slice(0,input.maxLength>0?input.maxLength:500);}
        input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
      });
      line.appendChild(b);
    });
    root.appendChild(line);
  });
  const space=document.createElement('button');space.type='button';space.className='physical-key space-key';space.textContent='SPACE';space.dataset.key='SPACE';space.addEventListener('click',()=>{
    const input=document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)?document.activeElement:($('#welcomeWin').hidden?null:$('#visitorName'));
    if(input){input.value+=' ';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}
  });root.appendChild(space);
})();
applyRoomLights();
$('#phoneContacts').addEventListener('click',()=>{$('#phoneBalloon').hidden=true;openDesktop();openApp('contact');});

/* ---------- power + welcome ---------- */
$('#powerBtn').addEventListener('click',()=>{
  playRoomSound('power');stage.classList.add('pc-powered');
  $('#powerBtn').hidden=true;$('#welcomeWin').hidden=false;$('#visitorName').focus();
  say('Computador ligado. Como você se chama?');
});
function enterPC(){
  visitorName=$('#visitorName').value.trim();
  playRoomSound('success');
  runBoot();
}
$('#enterBtn').addEventListener('click',enterPC);
$('#enterAnon').addEventListener('click',()=>{$('#visitorName').value='';runBoot();});
$('#visitorName').addEventListener('keydown',e=>{if(e.key==='Enter')enterPC();});

/* ---------- boot (trap-proof: hidden on load, skip bound at load, 6s fallback) ---------- */
let bootDone=false,bootTimer=null,bootFallback=null;
const BOOT_LINES=['SEE7VEN BIOS v2.6 — verificando memória... OK','Carregando SEE7VEN OS...','Inicializando estúdio...','Pronto. Bem-vindo!'];
function finishBoot(){
  if(bootDone)return;bootDone=true;
  if(bootTimer)clearInterval(bootTimer);
  if(bootFallback)clearTimeout(bootFallback);
  try{
    const ov=$('#bootOverlay');ov.hidden=true;ov.style.display='none';
  }catch(e){}
  try{openDesktop(true);}catch(e){}
}
function runBoot(){
  bootDone=false;
  const ov=$('#bootOverlay');ov.style.display='flex';ov.hidden=false;
  const lines=$('#bootLines');lines.innerHTML='';$('#bootFill').style.width='0%';$('#bootPct').textContent='0%';
  let p=0,li=0;
  bootTimer=setInterval(()=>{
    p=Math.min(100,p+Math.ceil(Math.random()*9+3));
    $('#bootFill').style.width=p+'%';$('#bootPct').textContent=p+'%';
    if(li<BOOT_LINES.length&&p>li*25){const d=document.createElement('div');d.textContent=BOOT_LINES[li];lines.appendChild(d);li++;}
    if(p>=100)finishBoot();
  },220);
  bootFallback=setTimeout(finishBoot,6000);
}
$('#bootSkip').addEventListener('click',()=>{finishBoot();});

/* ---------- desktop + window manager ---------- */
let zTop=20;
function openDesktop(fromBoot){
  const wasHidden=$('#desktopView').hidden;
  $('#desktopView').hidden=false;
  const greet=visitorName?`Oi, ${visitorName}! Bem-vindo ao SEE7VEN OS.`:`Oi, visitante! Bem-vindo ao SEE7VEN OS.`;
  // The greeting used to go only to #statusBar, which sits UNDER the
  // desktop (z-index 30 vs 100) — so it was never visible on the desktop.
  // Show it as a toast inside the desktop instead, only when entering.
  if(wasHidden){const g=$('#desktopGreet');$('#desktopGreetText').textContent=greet;g.hidden=false;}
  if(!window._desktopOpened){
    window._desktopOpened=true;
    setTimeout(()=>{openApp('skills');openApp('tools');openApp('poster');},300);
  }
  say(greet);
}
function closeDesktop(){$('#desktopView').hidden=true;$('#desktopGreet').hidden=true;$('#startMenu').hidden=true;say('De volta à sala.');}
$('#desktopGreetClose').addEventListener('click',()=>{$('#desktopGreet').hidden=true;});
$('#backBtn').addEventListener('click',closeDesktop);
$('#startBtn').addEventListener('click',()=>{$('#startMenu').hidden=!$('#startMenu').hidden;});
let soundOn=true;
$('#soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('#soundBtn').textContent=soundOn?'🔊':'🔇';if(soundOn)playRoomSound('success');say(soundOn?'Sons ativados.':'Sons desativados.');});

const PROJECTS=[
 {id:'sindpetshop',name:'SindPetshop-SP',cat:'Branding',img:'img/projeto-sindpetshop.webp',desc:'Ecossistema de comunicação institucional do sindicato: identidade, conteúdo para redes, vídeos e materiais de divulgação.',tags:['Branding','Comunicação','Vídeo']},
 {id:'cajamar',name:'Cajamar Fest',cat:'Branding',img:'img/projeto-cajamar.webp',desc:'Identidade e materiais de divulgação para festival: peças, comunicação visual e desdobramentos.',tags:['Branding','Evento']},
 {id:'venancio',name:'Pizzaria Venâncio',cat:'Branding',img:'img/projeto-venancio.webp',desc:'Identidade visual e peças para pizzaria: marca, cardápio e comunicação do dia a dia.',tags:['Branding','Design']},
 {id:'caprichae',name:'Caprichaê',cat:'Digital',img:'img/projeto-caprichae.webp',desc:'Identidade e presença digital de marca: visual, conteúdo e materiais.',tags:['Branding','Digital']},
 {id:'starpri',name:'Star Pri',cat:'Digital',img:'img/projeto-starpri.webp',desc:'Identidade e comunicação digital: marca, peças e conteúdo para redes.',tags:['Branding','Digital']},
 {id:'mkl',name:'Organizador de MKT / MKL',cat:'Digital',img:'img/projeto-mkl.webp',desc:'Ferramenta de organização de marketing: planejamento, tarefas e acompanhamento de campanhas.',tags:['Produto','Organização']},
 {id:'seon',name:'SEON',cat:'Digital',img:'img/projeto-seon.webp',desc:'Projeto de design e presença digital: identidade e materiais.',tags:['Design','Digital']},
 {id:'mibis',name:'MIBIS Dog',cat:'Branding',img:'img/projeto-mibis.webp',desc:'Identidade visual para marca do universo pet: marca e peças de comunicação.',tags:['Branding','Pet']},
 {id:'sabor',name:'Sabor do Sul',cat:'Branding',img:'img/projeto-sabor.webp',desc:'Identidade e materiais de comunicação para marca de gastronomia.',tags:['Branding','Gastronomia']},
 {id:'dicarias',name:'DiCárias',cat:'Vídeo',img:'img/projeto-dicarias.webp',desc:'Projeto de design e conteúdo: identidade e peças para redes e divulgação.',tags:['Design','Conteúdo']}];
const APPS=[
 {id:'portfolio',icon:'ⓥ',title:'Portfólio'},
 {id:'projects',icon:'🗂️',title:'Projetos'},
 {id:'about',icon:'👤',title:'Sobre mim'},
 {id:'gallery',icon:'🖼️',title:'Galeria'},
 {id:'resume',icon:'📄',title:'Currículo'},
 {id:'contact',icon:'✉️',title:'Contato'},
 {id:'games',icon:'🎮',title:'Jogos'},
 {id:'music',icon:'🎵',title:'Música'},
 {id:'paint',icon:'🎨',title:'Paint'},
 {id:'webcam',icon:'📷',title:'Webcam'},
 {id:'notes',icon:'📝',title:'Recados'},
 {id:'skills',icon:'📋',title:'competencias.txt'},
 {id:'tools',icon:'🧰',title:'ferramentas.txt'},
 {id:'poster',icon:'🖼️',title:'sindpetshop-poster.png'}];

function buildIcons(){
  const wrap=$('#desktopIcons');wrap.innerHTML='';
  APPS.filter(a=>['portfolio','projects','about','gallery','resume','contact','games','music','paint'].includes(a.id)).forEach(a=>{
    const b=document.createElement('button');b.className='dicon';b.innerHTML=`<span class="ic">${a.icon}</span><span>${a.title}</span>`;
    b.addEventListener('click',()=>openApp(a.id));wrap.appendChild(b);
  });
  const sp=$('#startPrograms');sp.innerHTML='';
  ['portfolio','projects','gallery','paint','webcam','games','music','notes'].forEach(id=>{
    const a=APPS.find(x=>x.id===id);const b=document.createElement('button');b.className='start-item';b.textContent=`${a.icon} ${a.title}`;
    b.addEventListener('click',()=>{$('#startMenu').hidden=true;openApp(id);});sp.appendChild(b);
  });
  const sw=$('#startWork');sw.innerHTML='';
  ['projects','about','resume','contact'].forEach(id=>{
    const a=APPS.find(x=>x.id===id);const b=document.createElement('button');b.className='start-item';b.textContent=`${a.icon} ${a.title}`;
    b.addEventListener('click',()=>{$('#startMenu').hidden=true;openApp(id);});sw.appendChild(b);
  });
}
buildIcons();

const openWins={};
function openApp(id){
  if(openWins[id]){const w=openWins[id];w.style.display='flex';w.style.zIndex=++zTop;refreshTaskbar();return;}
  const app=APPS.find(a=>a.id===id);if(!app)return;
  const w=document.createElement('div');w.className='win';w.dataset.app=id;
  w.style.left=(40+Object.keys(openWins).length*28)+'px';w.style.top=(30+Object.keys(openWins).length*24)+'px';
  w.innerHTML=`<div class="win-title"><span class="t">${app.icon} ${esc(app.title)}</span><button class="win-btn" data-w="min" aria-label="Minimizar">−</button><button class="win-btn" data-w="max" aria-label="Maximizar">☐</button><button class="win-btn" data-w="close" aria-label="Fechar">×</button></div><div class="win-body"></div>`;
  $('#windows').appendChild(w);openWins[id]=w;
  w.querySelector('.win-body').innerHTML=renderApp(id);
  w.querySelectorAll('.win-btn').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.w;
    if(k==='close'){w.remove();delete openWins[id];refreshTaskbar();}
    else if(k==='min'){w.style.display='none';refreshTaskbar();}
    else if(k==='max'){w.classList.toggle('maximized');}
  }));
  const title=w.querySelector('.win-title');
  title.addEventListener('pointerdown',e=>{
    if(e.target.classList.contains('win-btn'))return;
    const r=w.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;
    const mv=ev=>{w.style.left=Math.max(0,ev.clientX-ox)+'px';w.style.top=Math.max(0,ev.clientY-oy)+'px';};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);
  });
  w.addEventListener('pointerdown',()=>{w.style.zIndex=++zTop;});
  w.style.zIndex=++zTop;
  afterOpen(id,w);
  refreshTaskbar();
}
function refreshTaskbar(){
  const tb=$('#taskbarApps');tb.innerHTML='';
  Object.keys(openWins).forEach(id=>{
    const a=APPS.find(x=>x.id===id);const b=document.createElement('button');b.className='task-app';b.textContent=`${a.icon} ${a.title}`;
    b.addEventListener('click',()=>{const w=openWins[id];w.style.display='flex';w.style.zIndex=++zTop;});
    tb.appendChild(b);
  });
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!$('#startMenu').hidden){$('#startMenu').hidden=true;return;}
    const ids=Object.keys(openWins);if(ids.length){const w=openWins[ids[ids.length-1]];w.remove();delete openWins[ids[ids.length-1]];refreshTaskbar();}
  }
});

/* ---------- app content ---------- */
function renderApp(id){
  const greet=visitorName?`Olá, ${esc(visitorName)}!`:'Olá, visitante!';
  switch(id){
    case 'portfolio':return `<h2>${greet} Seja bem-vindo ao meu mundo em miniatura.</h2><p>Sou Gustavo Santos, diretor criativo e designer com 6 anos de experiência — trabalho com design desde os 15 anos. Transformo briefing em sistema: estratégia, identidade, conteúdo, vídeo, 3D e web, do conceito à entrega.</p><p>Clique em um ícone da área de trabalho para explorar meu trabalho, me conhecer melhor ou ver meus projetos!</p><button class="btn orange" data-goto="projects">Ver projetos</button><button class="btn" data-goto="resume">Currículo</button><button class="btn" data-goto="contact">Contato</button>`;
    case 'projects':return `<h2>Trabalhos selecionados</h2><p>10 projetos em design, branding, vídeo e comunicação. Prévias ilustrativas — os cases completos estão no Behance.</p><div class="filters" id="projFilters"><button class="on" data-f="Todos">Todos</button><button data-f="Branding">Branding</button><button data-f="Redes sociais">Redes sociais</button><button data-f="Vídeo">Vídeo</button><button data-f="Ilustração">Ilustração</button><button data-f="Digital">Digital</button></div><div class="proj-grid" id="projGrid"></div><p><a href="https://www.behance.net/wedeseeven" target="_blank" rel="noopener">Ver perfil completo no Behance ↗</a></p>`;
    case 'about':return `<h2>Sobre mim</h2><p>Sou diretor criativo e designer em São Paulo. Criei a SEE7VEN — Creative Presence Studio — e atuo na comunicação institucional do SindPetshop-SP. Já passei por eventos, cenografia, vídeo e produção gráfica, sempre com leitura de segmento, público e canal antes do formato.</p><p><span class="tag">Branding</span><span class="tag">Direção de arte</span><span class="tag">Redes sociais</span><span class="tag">Vídeo</span><span class="tag">Motion</span><span class="tag">3D</span><span class="tag">Cenografia</span></p><h3>Onde trabalhei</h3><p>SEE7VEN (criador), SindPetshop-SP, Publi Eventos, Love Funk, GR6.</p><h3>Ferramentas</h3><p>Photoshop, Illustrator, After Effects, Premiere, Figma, Blender 3D, Cinema 4D, CorelDRAW, Spline.</p><h3>Idiomas</h3><p>Português (nativo) · Libras (avançado) · Inglês (intermediário)</p><button class="btn orange" data-goto="resume">Abrir currículo</button> <a class="btn ghost" href="https://www.behance.net/wedeseeven" target="_blank" rel="noopener">Behance ↗</a>`;
    case 'gallery':return `<h2>Galeria de fotos</h2><p>Pastas por projeto — cada uma com a prévia ilustrativa do trabalho.</p><div class="proj-grid" id="galGrid"></div><h3>SUAS FOTOS</h3><p>Você pode adicionar fotos suas aqui. Elas ficam só neste navegador e não são enviadas para lugar nenhum.</p><input type="file" id="visitorPhotos" accept="image/*" multiple><div id="visitorGallery"></div><p id="visitorCount">0 fotos</p>`;
    case 'resume':return `<div class="doc"><h2>GUSTAVO SANTOS</h2><p><strong>Diretor Criativo &amp; Designer</strong> | São Paulo, SP<br>Telefone: (11) 92062-6850 · E-mail: Seevenprojects@gmail.com<br>Portfólio: seeven-lp.vercel.app · LinkedIn: linkedin.com/in/gustavo-seeven · Behance: behance.net/wedeseeven</p><h3>Resumo Profissional</h3><p>Diretor criativo e designer com 6 anos de experiência, do briefing à entrega: estratégia, identidade visual, conteúdo, vídeo, 3D e web. Leitura de segmento, público e canal antes do formato. Experiência em produção gráfica, fechamento de arquivo e cenografia para eventos.</p><h3>Experiência Profissional</h3><p><strong>Criador / Diretor Criativo — SEE7VEN</strong><br>Estúdio de presença criativa: direção, branding, vídeo e web.</p><p><strong>Marketing — SindPetshop-SP</strong><br>Comunicação institucional: identidade, redes sociais, vídeos e materiais.</p><p><strong>Vídeo Maker — Love Funk / GR6</strong><br>Vídeo e conteúdo para eventos e artistas.</p><p><strong>Arte Finalista — Comunicação Visual e Cenografia — Publi Eventos</strong><br>Cenografia para eventos: palco, estruturas, tendas, painéis e sinalização.</p><h3>Projetos Selecionados</h3><p>SindPetshop-SP · Cajamar Fest · Pizzaria Venâncio · Caprichaê · Star Pri · MKL</p><h3>Competências</h3><p>Direção criativa, branding, arte final, edição de vídeo, motion graphics, animação 3D, web design, social media, IA generativa, cenografia.</p><h3>Ferramentas</h3><p>Adobe Photoshop, Adobe Illustrator, Adobe After Effects, Adobe Premiere, Figma, Blender 3D, Cinema 4D, CorelDRAW, Spline.</p><h3>Idiomas</h3><p>Português (nativo), Libras (avançado), Inglês (intermediário).</p><h3>Disponibilidade</h3><p>A partir de 16/12/2026 — presencial, híbrido, freelance e contrato.</p></div><button class="btn orange" id="dlResume">Baixar PDF</button>`;
    case 'contact':return `<h2>Quer falar comigo? Escolha o canal:</h2><p><strong>WhatsApp:</strong> (11) 92062-6850<br><strong>E-mail:</strong> Seevenprojects@gmail.com<br><strong>LinkedIn:</strong> linkedin.com/in/gustavo-seeven<br><strong>Behance:</strong> behance.net/wedeseeven</p><button class="btn orange" data-goto="notes">Deixar um recado</button> <a class="btn ghost" href="https://www.behance.net/wedeseeven" target="_blank" rel="noopener">Behance ↗</a> <a class="btn ghost" href="curriculo-gustavo-santos.pdf" download>Currículo em PDF</a>`;
    case 'games':return `<h2>Jogos</h2><div class="proj-grid"><button class="proj-card" data-game="snake"><span>🐍 Cobrinha</span><small>Coma o máximo de maçãs que conseguir.</small></button><button class="proj-card" data-game="tictac"><span>❌⭕ Jogo da Velha</span><small>Contra o computador ou contra um amigo.</small></button><button class="proj-card" data-game="memory"><span>🃏 Memória</span><small>Encontre os 6 pares de cartas.</small></button></div><div id="gameArea"></div>`;
    case 'music':return `<h2>SEE7VEN FM</h2><p>Beats lo-fi gerados no navegador, na hora — tocam enquanto você navega no desktop.</p><p><strong id="trackName">Faixa 1/3 — Neon Nights</strong></p><button class="btn" id="musicPrev">⏮ Anterior</button><button class="btn orange" id="musicPlay">▶ Tocar</button><button class="btn" id="musicNext">Próxima ⏭</button><p><small>Sem álbum de terceiros: a música aqui é gerada por WebAudio.</small></p>`;
    case 'paint':return `<h2>Paint</h2><p>Desenhe com o mouse ou o dedo.</p><div id="paintColors"></div><label>Espessura: <input type="range" id="paintSize" min="2" max="30" value="10"> <span id="paintSizeVal">10 px</span></label><br><button class="btn" id="paintBrush">🖌️ Pincel</button><button class="btn" id="paintErase">🧽 Borracha</button><button class="btn" id="paintUndo">↩ Desfazer</button><button class="btn" id="paintClear">🗑 Limpar tudo</button><button class="btn orange" id="paintSave">💾 Salvar PNG</button><br><canvas id="paintCanvas" width="520" height="320"></canvas>`;
    case 'webcam':return `<h2>SEE7VEN CAM</h2><p>A câmera só será ativada quando você autorizar.</p><video id="camVideo" width="100%" autoplay playsinline style="background:#000;border-radius:8px"></video><br><button class="btn orange" id="camOn">Ligar webcam</button><button class="btn" id="camShot">Fotografar</button><button class="btn" id="camOff">Desligar</button><p id="camMsg"></p>`;
    case 'notes':return `<h2>Recados</h2><p>Escreva um recado — ele fica só neste navegador.</p><textarea id="noteText" maxlength="280" placeholder="Oi, Gustavo! Adorei o seu portfólio..."></textarea><div><span id="noteCount">0/280</span></div><input type="text" id="noteName" placeholder="Seu nome" maxlength="30"><div id="noteColors"></div><button class="btn orange" id="notePost">Colar no mural</button><button class="btn" id="noteMail">Enviar por e-mail</button><h3>Recados colados</h3><div id="notesList"></div>`;
    case 'skills':return `<h2>competencias.txt</h2><p><strong>Habilidades técnicas:</strong> direção criativa, branding e identidade visual, arte final e fechamento de arquivo, produção gráfica, cenografia para eventos, edição de vídeo, motion graphics, animação e modelagem 3D, web design, social media e IA generativa.</p><p>Colaboração em projetos multidisciplinares, do briefing à entrega.</p>`;
    case 'tools':return `<h2>ferramentas.txt</h2><p><strong>Ferramentas:</strong> Adobe Photoshop, Adobe Illustrator, Adobe After Effects, Adobe Premiere, Figma, Blender 3D, Cinema 4D, CorelDRAW, Spline.</p>`;
    case 'poster':return `<h2>sindpetshop-poster.png</h2><img src="img/projeto-sindpetshop.webp" alt="Prévia do projeto SindPetshop-SP"><p>Prévia ilustrativa do ecossistema de comunicação institucional do SindPetshop-SP. O case completo está no Behance.</p>`;
    default:return '<p>App em breve.</p>';
  }
}
function projectCard(p,detail){
  return `<button class="proj-card" data-proj="${p.id}"><img src="${p.img}" alt="Prévia do projeto ${esc(p.name)}" loading="lazy"><span>${esc(p.name)}</span><small>${esc(p.cat)}</small></button>`;
}
function renderProjects(w,filter){
  const grid=w.querySelector('#projGrid');if(!grid)return;
  const list=PROJECTS.filter(p=>filter==='Todos'||p.cat===filter||(filter==='Redes sociais'&&['SindPetshop-SP','Star Pri','DiCárias'].includes(p.name))||(filter==='Ilustração'&&['SindPetshop-SP','Cajamar Fest'].includes(p.name)));
  grid.innerHTML=list.map(p=>projectCard(p)).join('')||'<p>Nenhum projeto nesse filtro.</p>';
  grid.querySelectorAll('[data-proj]').forEach(b=>b.addEventListener('click',()=>showProjectDetail(w,b.dataset.proj)));
}
function showProjectDetail(w,id){
  const p=PROJECTS.find(x=>x.id===id);const i=PROJECTS.indexOf(p);
  const body=w.querySelector('.win-body');
  body.innerHTML=`<button class="btn ghost" id="backProj">← Todos os projetos</button><h2>${esc(p.name)}</h2><img src="${p.img}" alt="Prévia do projeto ${esc(p.name)}"><p>${esc(p.desc)}</p><p>${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</p><p><small>Prévia ilustrativa — o case completo está no Behance.</small></p><button class="btn" id="prevProj">← Anterior</button><button class="btn" id="nextProj">Próximo →</button> <a class="btn orange" href="https://www.behance.net/wedeseeven" target="_blank" rel="noopener">Behance ↗</a>`;
  body.querySelector('#backProj').addEventListener('click',()=>{body.innerHTML=renderApp('projects');afterOpen('projects',w);});
  body.querySelector('#prevProj').addEventListener('click',()=>showProjectDetail(w,PROJECTS[(i-1+PROJECTS.length)%PROJECTS.length].id));
  body.querySelector('#nextProj').addEventListener('click',()=>showProjectDetail(w,PROJECTS[(i+1)%PROJECTS.length].id));
}
function afterOpen(id,w){
  const body=w.querySelector('.win-body');
  body.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>openApp(b.dataset.goto)));
  if(id==='projects'){
    renderProjects(w,'Todos');
    body.querySelectorAll('#projFilters button').forEach(b=>b.addEventListener('click',()=>{
      body.querySelectorAll('#projFilters button').forEach(x=>x.classList.remove('on'));b.classList.add('on');renderProjects(w,b.dataset.f);
    }));
  }
  if(id==='gallery'){
    const g=body.querySelector('#galGrid');
    g.innerHTML=PROJECTS.map(p=>`<button class="proj-card" data-gal="${p.id}"><img src="${p.img}" alt="Prévia ${esc(p.name)}"><span>${esc(p.name)}</span><small>1 prévia ilustrativa</small></button>`).join('');
    g.querySelectorAll('[data-gal]').forEach(b=>b.addEventListener('click',()=>{openApp('projects');setTimeout(()=>{const pw=openWins['projects'];if(pw)showProjectDetail(pw,b.dataset.gal);},150);}));
    const inp=body.querySelector('#visitorPhotos');
    inp.addEventListener('change',()=>{
      const vg=body.querySelector('#visitorGallery');let n=0;
      [...inp.files].forEach(f=>{const r=new FileReader();r.onload=e=>{const im=document.createElement('img');im.src=e.target.result;im.style.cssText='width:90px;height:90px;object-fit:cover;border-radius:8px;margin:4px';vg.appendChild(im);n++;body.querySelector('#visitorCount').textContent=n+' fotos';};r.readAsDataURL(f);});
    });
  }
  if(id==='resume'){const d=body.querySelector('#dlResume');if(d)d.addEventListener('click',()=>{const a=document.createElement('a');a.href='curriculo-gustavo-santos.pdf';a.download='curriculo-gustavo-santos.pdf';a.click();});}
  if(id==='notes')initNotes(body);
  if(id==='music')initMusic(body);
  if(id==='paint')initPaint(body);
  if(id==='webcam')initCam(body);
  if(id==='games')initGames(body);
}

/* ---------- notes ---------- */
function initNotes(body){
  const colors=['#fff8c6','#ffc7dd','#d9c6ff','#c6f5d9'];let col=colors[0];
  const cc=body.querySelector('#noteColors');
  colors.forEach(c=>{const s=document.createElement('span');s.className='color-pick'+(c===col?' on':'');s.style.background=c;s.addEventListener('click',()=>{col=c;cc.querySelectorAll('.color-pick').forEach(x=>x.classList.remove('on'));s.classList.add('on');});cc.appendChild(s);});
  const ta=body.querySelector('#noteText');
  ta.addEventListener('input',()=>body.querySelector('#noteCount').textContent=ta.value.length+'/280');
  const list=body.querySelector('#notesList');
  const load=()=>{try{return JSON.parse(localStorage.getItem('seeven-notes')||'[]');}catch(e){return[];}};
  const draw=()=>{const ns=load();list.innerHTML=ns.length?ns.map(n=>`<div class="note-card" style="background:${esc(n.c)}"><strong>${esc(n.n)}</strong><br>${esc(n.t)}</div>`).join(''):'<p>Ainda não há recados — seja o primeiro!</p>';};
  draw();
  body.querySelector('#notePost').addEventListener('click',()=>{
    if(!ta.value.trim())return;const ns=load();ns.unshift({n:body.querySelector('#noteName').value.trim()||'Visitante',t:ta.value.trim(),c:col});
    try{localStorage.setItem('seeven-notes',JSON.stringify(ns));}catch(e){}
    ta.value='';body.querySelector('#noteCount').textContent='0/280';draw();
  });
  body.querySelector('#noteMail').addEventListener('click',()=>{
    location.href='mailto:Seevenprojects@gmail.com?subject='+encodeURIComponent('Recado no portfólio SEE7VEN')+'&body='+encodeURIComponent((body.querySelector('#noteName').value.trim()||'Visitante')+': '+ta.value.trim());
  });
}

/* ---------- music: generative lo-fi via WebAudio ---------- */
let audioCtx=null,musicTimer=null,trackI=0,musicOn=false;
const TRACKS=[{name:'Faixa 1/3 — Neon Nights',root:220},{name:'Faixa 2/3 — Mesa de Domingo',root:196},{name:'Faixa 3/3 — Lava Lamp',root:174}];
function initMusic(body){
  const playBtn=body.querySelector('#musicPlay'),nameEl=body.querySelector('#trackName');
  const note=(f,t,dur,type='sine',g=0.05)=>{const o=audioCtx.createOscillator(),gn=audioCtx.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+0.05);gn.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(gn);gn.connect(audioCtx.destination);o.start(t);o.stop(t+dur+0.1);};
  const step=()=>{
    if(!musicOn)return;const t=audioCtx.currentTime;const r=TRACKS[trackI].root;
    [1,1.5,2,2.5].forEach((m,i)=>note(r*m,t+i*0.45,0.5,'sine',0.06));
    note(r/2,t,1.8,'triangle',0.08);
    musicTimer=setTimeout(step,1800);
  };
  const setTrack=()=>{nameEl.textContent=TRACKS[trackI].name;};
  playBtn.addEventListener('click',()=>{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    audioCtx.resume();musicOn=!musicOn;
    playBtn.textContent=musicOn?'⏸ Pausar':'▶ Tocar';
    if(musicOn)step();else clearTimeout(musicTimer);
  });
  body.querySelector('#musicPrev').addEventListener('click',()=>{trackI=(trackI-1+TRACKS.length)%TRACKS.length;setTrack();});
  body.querySelector('#musicNext').addEventListener('click',()=>{trackI=(trackI+1)%TRACKS.length;setTrack();});
}

/* ---------- paint ---------- */
function initPaint(body){
  const cv=body.querySelector('#paintCanvas'),ctx=cv.getContext('2d');
  const colors=['#111','#8cff00','#ff5da2','#4db8ff','#f5d90a','#7ee081','#fff'];
  let color=colors[0],size=10,erasing=false,drawing=false,hist=[];
  const cc=body.querySelector('#paintColors');
  colors.forEach(c=>{const s=document.createElement('span');s.className='color-pick';s.style.background=c;s.addEventListener('click',()=>{color=c;erasing=false;});cc.appendChild(s);});
  body.querySelector('#paintSize').addEventListener('input',e=>{size=+e.target.value;body.querySelector('#paintSizeVal').textContent=size+' px';});
  body.querySelector('#paintBrush').addEventListener('click',()=>erasing=false);
  body.querySelector('#paintErase').addEventListener('click',()=>erasing=true);
  body.querySelector('#paintUndo').addEventListener('click',()=>{const last=hist.pop();if(last){ctx.putImageData(last,0,0);}});
  body.querySelector('#paintClear').addEventListener('click',()=>{hist.push(ctx.getImageData(0,0,cv.width,cv.height));ctx.clearRect(0,0,cv.width,cv.height);});
  body.querySelector('#paintSave').addEventListener('click',()=>{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='seeven-paint.png';a.click();});
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height};};
  cv.addEventListener('pointerdown',e=>{drawing=true;hist.push(ctx.getImageData(0,0,cv.width,cv.height));const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);ctx.lineWidth=size;ctx.lineCap='round';ctx.strokeStyle=erasing?'#fff':color;ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.moveTo(p.x,p.y);});
  cv.addEventListener('pointerup',()=>drawing=false);
  cv.addEventListener('pointerleave',()=>drawing=false);
}

/* ---------- webcam ---------- */
function initCam(body){
  const v=body.querySelector('#camVideo'),msg=body.querySelector('#camMsg');let stream=null;
  body.querySelector('#camOn').addEventListener('click',async()=>{
    try{stream=await navigator.mediaDevices.getUserMedia({video:true});v.srcObject=stream;msg.textContent='Câmera ligada.';}
    catch(e){msg.textContent='Não foi possível ligar a câmera. Verifique a permissão do navegador.';}
  });
  body.querySelector('#camShot').addEventListener('click',()=>{
    if(!stream){msg.textContent='Ligue a webcam primeiro.';return;}
    const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
    const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='seeven-cam.png';a.click();msg.textContent='Foto salva!';
  });
  body.querySelector('#camOff').addEventListener('click',()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;msg.textContent='Câmera desligada.';}});
}

/* ---------- games ---------- */
function initGames(body){
  body.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>{
    const area=body.querySelector('#gameArea');
    if(b.dataset.game==='snake')snakeGame(area);
    if(b.dataset.game==='tictac')ticTac(area);
    if(b.dataset.game==='memory')memoryGame(area);
  }));
}
function snakeGame(area){
  area.innerHTML=`<h3>Cobrinha</h3><canvas id="snakeCanvas" width="300" height="300"></canvas><p><span id="snakeScore">0 pontos</span> · Recorde: <span id="snakeBest">0</span></p><button class="btn orange" id="snakeStart">Jogar de novo</button><div><button class="btn" data-dir="up">↑</button><button class="btn" data-dir="left">←</button><button class="btn" data-dir="down">↓</button><button class="btn" data-dir="right">→</button></div>`;
  const cv=area.querySelector('#snakeCanvas'),ctx=cv.getContext('2d');
  let snake=[{x:5,y:5}],dir={x:1,y:0},food={x:8,y:8},score=0,best=+(localStorage.getItem('seeven-snake')||0),timer=null,over=false;
  area.querySelector('#snakeBest').textContent=best;
  const draw=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);ctx.fillStyle='#8cff00';ctx.fillRect(food.x*20,food.y*20,18,18);ctx.fillStyle='#111';snake.forEach(s=>ctx.fillRect(s.x*20,s.y*20,18,18));};
  const step=()=>{
    if(over)return;
    const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(head.x<0||head.y<0||head.x>=15||head.y>=15||snake.some(s=>s.x===head.x&&s.y===head.y)){over=true;area.querySelector('#snakeScore').textContent='Fim de jogo — '+score+' pontos';return;}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){score++;area.querySelector('#snakeScore').textContent=score+' pontos';food={x:Math.floor(Math.random()*15),y:Math.floor(Math.random()*15)};if(score>best){best=score;localStorage.setItem('seeven-snake',best);area.querySelector('#snakeBest').textContent=best;}}
    else snake.pop();
    draw();
  };
  const start=()=>{snake=[{x:5,y:5}];dir={x:1,y:0};score=0;over=false;area.querySelector('#snakeScore').textContent='0 pontos';clearInterval(timer);timer=setInterval(step,160);draw();};
  area.querySelector('#snakeStart').addEventListener('click',start);
  area.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{const d=b.dataset.dir;dir={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}[d];}));
  document.addEventListener('keydown',function h(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){dir={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}}[e.key];}});
  draw();
}
function ticTac(area){
  area.innerHTML=`<h3>Jogo da Velha</h3><p id="ttMsg">Vez do X</p><div class="game-board" id="ttBoard"></div><button class="btn" id="ttMode">Modo: contra o computador</button> <button class="btn orange" id="ttReset">Jogar de novo</button>`;
  let board=Array(9).fill(''),turn='X',vsCpu=true,done=false;
  const msg=area.querySelector('#ttMsg'),bd=area.querySelector('#ttBoard');
  const winLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const draw=()=>{bd.innerHTML='';board.forEach((v,i)=>{const b=document.createElement('button');b.className='game-cell';b.textContent=v;b.addEventListener('click',()=>play(i));bd.appendChild(b);});};
  const check=()=>{for(const l of winLines){if(board[l[0]]&&board[l[0]]===board[l[1]]&&board[l[1]]===board[l[2]])return board[l[0]];}return board.every(Boolean)?'E':null;};
  const play=i=>{
    if(done||board[i])return;board[i]=turn;
    const w=check();if(w){done=true;msg.textContent=w==='E'?'Empate!':`Vencedor: ${w}`;draw();return;}
    turn=turn==='X'?'O':'X';msg.textContent='Vez do '+turn;draw();
    if(vsCpu&&turn==='O'&&!done){setTimeout(()=>{const free=board.map((v,i)=>v?null:i).filter(x=>x!==null);if(!free.length)return;play(free[Math.floor(Math.random()*free.length)]);},400);}
  };
  area.querySelector('#ttMode').addEventListener('click',e=>{vsCpu=!vsCpu;e.target.textContent='Modo: '+(vsCpu?'contra o computador':'2 jogadores');board=Array(9).fill('');turn='X';done=false;msg.textContent='Vez do X';draw();});
  area.querySelector('#ttReset').addEventListener('click',()=>{board=Array(9).fill('');turn='X';done=false;msg.textContent='Vez do X';draw();});
  draw();
}
function memoryGame(area){
  area.innerHTML=`<h3>Memória</h3><p><span id="memPairs">0 de 6 pares</span> · Jogadas: <span id="memMoves">0</span></p><div class="mem-grid" id="memGrid"></div><button class="btn orange" id="memReset">Jogar de novo</button>`;
  const symbols=['●','■','▲','★','◆','♥'];
  let deck=[],flipped=[],pairs=0,moves=0,lock=false;
  const start=()=>{
    deck=[...symbols,...symbols].sort(()=>Math.random()-0.5);flipped=[];pairs=0;moves=0;lock=false;
    area.querySelector('#memPairs').textContent='0 de 6 pares';area.querySelector('#memMoves').textContent='0';
    const g=area.querySelector('#memGrid');g.innerHTML='';
    deck.forEach((s,i)=>{const b=document.createElement('button');b.className='mem-card';b.textContent='?';b.addEventListener('click',()=>{
      if(lock||b.textContent!== '?' )return;b.textContent=s;flipped.push({i,b,s});
      if(flipped.length===2){moves++;area.querySelector('#memMoves').textContent=moves;
        if(flipped[0].s===flipped[1].s){pairs++;area.querySelector('#memPairs').textContent=pairs+' de 6 pares';flipped=[];if(pairs===6)area.querySelector('#memPairs').textContent='Você venceu! 🎉';}
        else{lock=true;setTimeout(()=>{flipped.forEach(f=>f.b.textContent='?');flipped=[];lock=false;},800);}
      }
    });g.appendChild(b);});
  };
  area.querySelector('#memReset').addEventListener('click',start);start();
}
applyLang();
