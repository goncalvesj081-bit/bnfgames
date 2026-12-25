/* Telas, sons, voz e ações. Todo clique passa por act() via data-a / data-v. */
const $=s=>document.querySelector(s);
const toTop=()=>scrollTo(0,0);
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const REACOES=['👏','😂','😱','🍀','🔥','😭'];
const vozOn=()=>PREF.voz==null?souHost():!!PREF.voz;

let tAv=0;
function aviso(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(tAv);tAv=setTimeout(()=>e.className='',4000)}
function voa(e,nome){const d=document.createElement('div');d.className='rx';d.innerHTML=`${e}<small>${esc(nome||'')}</small>`;d.style.left=(8+Math.random()*78)+'%';$('#voa').appendChild(d);setTimeout(()=>d.remove(),2600);if($('#voa').childElementCount>24)$('#voa').firstChild.remove()}
function confete(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=['#d8432f','#e9a52b','#2f7f62','#2d6ea3','#8a4b9c','#f7f0de'];let h='';for(let i=0;i<70;i++)h+=`<i class="cf" style="left:${Math.random()*100}%;background:${c[i%6]};animation-delay:${Math.random()*.9}s;animation-duration:${1.8+Math.random()*1.6}s"></i>`;const d=document.createElement('div');d.innerHTML=h;$('#voa').appendChild(d);setTimeout(()=>d.remove(),4600)}

let AC=null;
function som(k){
  if(!PREF.som)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const n={bola:[[520,0,.07],[780,.07,.1]],marca:[[330,0,.05]],nao:[[200,0,.16],[150,.16,.22]],ganha:[[523,0,.12],[659,.12,.12],[784,.24,.12],[1047,.36,.3]]}[k]||[];
    n.forEach(([f,t,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t+d);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+d)})
  }catch(e){}
}
function fala(t){if(!vozOn()||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';const v=speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
function canta(n,tipo){som('bola');const l=letra(n,tipo);fala(`${CANTO[n]?CANTO[n]+'. ':''}${l?l+', ':''}${n}`)}
let tPop=0;
function comemora(vs,meu,s){som('ganha');UI.pop={vs,meu,s};if(meu)confete();fala('Bingo! '+vs.map(v=>v.nome+', '+pNome(s.cfg.tipo,v.k)).join('. '));clearTimeout(tPop);tPop=setTimeout(()=>{UI.pop=null;render()},7500)}

/* ---------- peças ---------- */
const b=(a,t,cls='',v='',ex='')=>`<button type="button" class="bt ${cls}" data-a="${a}" data-v="${esc(v)}" ${ex}>${t}</button>`;
const bola=(n,tipo,cls='')=>`<span class="bola c${corDe(n,tipo)} ${cls}">${tipo===75?`<small>${letra(n,tipo)}</small>`:''}<b>${n}</b></span>`;
function vCart(g,tipo,o){
  const m=o.m||new Set(),cab=tipo===75?`<div class="cab">${[...LETRAS].map((l,i)=>`<span class="c${i}">${l}</span>`).join('')}</div>`:'';
  return`<div class="cart t${tipo} ${o.fixa?'fixa':''}">${o.tit?`<div class="ct">${o.tit}</div>`:''}${cab}<div class="grd">${g.flat().map(n=>n===null?'<span class="vz"></span>':n===0?'<span class="nu on livre" aria-label="Casa livre">★</span>':
    o.fixa?`<span class="nu ${m.has(n)?'on':''}">${n}</span>`:`<button type="button" class="nu ${m.has(n)?'on':''}" data-a="marca" data-v="${n}" aria-pressed="${m.has(n)}">${n}</button>`).join('')}</div></div>`;
}
const linkSala=()=>location.origin+location.pathname+'?sala='+COD+(DEV?location.hash:'');
const convite=()=>`Bora jogar bingo? Entra na minha sala: ${linkSala()}`;
function vQR(){try{const q=qrcode(0,'M');q.addData(linkSala());q.make();return`<div class="qr">${q.createSvgTag({cellSize:4,margin:8,scalable:true})}</div><p class="mut ce">Aponte a câmera do celular para entrar na sala.</p>`}catch(e){return''}}
const seg=(a,ops,at)=>`<div class="seg">${ops.map(([v,t])=>`<button type="button" class="${String(v)===String(at)?'on':''}" aria-pressed="${String(v)===String(at)}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
const liga=(a,t,on,v='')=>`<button type="button" class="lig ${on?'on':''}" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}"><span>${t}</span><i></i></button>`;

/* ---------- telas ---------- */
function vCapa(){
  const q=limpaCod(new URLSearchParams(location.search).get('sala'));
  const bl=[7,22,33,51,68];
  return`<div class="capa"><a class="volta" href="./index.html">← BNF GAMES</a>
  <div class="logo" aria-hidden="true">${[...LETRAS].map((l,i)=>`<span class="bola c${i} gd"><small>${bl[i]}</small><b>${l}</b></span>`).join('')}</div>
  <h1>Bingo</h1><p class="sub">${q?`Você foi chamado para a sala <b>${q}</b>.`:'Crie a sala, mande o link e jogue com todo mundo ao mesmo tempo.'}</p>
  <div class="px"><label for="nome">Seu nome</label><input id="nome" maxlength="18" autocomplete="nickname" placeholder="Como vão te chamar" value="${esc(PREF.nome)}">
  ${q?b('entrar',`Entrar na sala ${q}`,'gr',q)+b('criar','Criar outra sala','sec'):
    b('criar','Criar sala','gr')+`<div class="ou"><span>ou entre numa sala</span></div><div class="lin"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off" aria-label="Código da sala" placeholder="Código">${b('entrar','Entrar','sec')}</div>`}
  </div><p class="mut ce">Grátis, sem cadastro. O dinheiro fica fora: aqui só se joga por diversão.</p></div>`;
}
function vTopo(){
  return`<header class="topo"><div><small>Sala</small><b class="cod">${COD}</b></div><div class="tb">
  ${b('conv','Convidar','mini')}${b('sair',UI.conf==='sair'?'Sair mesmo?':'Sair','mini '+(UI.conf==='sair'?'pg':'sec'))}</div></header>
  ${!ON?`<div class="faixa">${Date.now()-tEntrou>9000?'O servidor das salas não responde, então ninguém consegue entrar agora. Confira a internet; continuo tentando.':'Conectando à sala…'}</div>`:UI.semHost&&S?'<div class="faixa">O anfitrião está fora do ar. Se ele não voltar, outro jogador assume.</div>':''}`;
}
function vEspera(){
  const s=Math.round((Date.now()-tEntrou)/1000);
  return vTopo()+`<div class="px ce"><h2>Procurando a sala ${COD}</h2><p>${!ON&&s>9?'Não deu para falar com o servidor das salas. Confira a internet; continuo tentando.':s>9?'Ninguém respondeu ainda. Confira o código e peça para quem criou a sala voltar para a tela do jogo.':'Só um instante.'}</p><div class="gira"></div>${s>9?b('criar','Criar uma sala nova','sec'):''}</div>`;
}
function vConv(){
  return`<div class="px"><h2>Chame a turma</h2><div class="codg" aria-label="Código da sala">${[...COD].map(c=>`<span>${c}</span>`).join('')}</div>
  <div class="gb">${navigator.share?b('share','Compartilhar','gr'):''}<a class="bt ${navigator.share?'sec':'gr'}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(convite())}">WhatsApp</a>${b('copia','Copiar link','sec')}${b('qr',UI.qr?'Esconder QR':'QR Code','sec')}</div>${UI.qr?vQR():''}</div>`;
}
function vJogs(){
  const ult=S.cfg.pr[S.cfg.pr.length-1],set=new Set(S.bolas),jogo=S.fase!=='lobby';
  const l=JOG.map(j=>({...j,f:jogo&&jogando(j.id)?Math.min(...cartelasDe(j.id).map(g=>faltam(g,S.cfg.tipo,ult,set))):99,p:S.pontos[j.id]||0})).sort((a,c)=>jogo?a.f-c.f||c.p-a.p:c.p-a.p||(a.nome<c.nome?-1:1));
  return`<div class="px"><h2>${pl(l.length,'pessoa','pessoas')} na sala</h2><ul class="jogs">${l.map(j=>`<li><span class="av c${hashS(j.id)%5}">${esc(j.nome[0]||'?').toUpperCase()}</span><span class="nm">${esc(j.nome)}${j.id===meuId?' <em>(você)</em>':''}<small>${[j.id===S.host?'anfitrião':'',!jogando(j.id)?'só canta':'',j.p?pl(j.p,'prêmio','prêmios'):''].filter(Boolean).join(' · ')}</small></span>
  ${j.f<99?`<span class="fl ${j.f<=2?'q':''}">${j.f?`falta${j.f>1?'m':''} ${j.f}`:'fechou'}</span>`:souHost()&&j.id!==meuId&&S.fase==='lobby'?b('passa',UI.conf==='p'+j.id?'Confirmar':'Passar comando','mini sec',j.id):''}</li>`).join('')}</ul>${jogo?`<p class="mut">O número mostra quanto falta para ${pNome(S.cfg.tipo,ult).toLowerCase()}.</p>`:''}</div>`;
}
function vCfg(){
  const c=S.cfg,P=PREMIOS[c.tipo];
  if(!souHost())return`<div class="px"><h2>Como vai ser</h2><p>Bingo de ${c.tipo} bolas, ${pl(c.cart,'cartela','cartelas')} por pessoa. ${c.auto?`Uma bola a cada ${c.auto} segundos.`:'O anfitrião sorteia cada bola.'}</p><ul class="prs">${c.pr.map(k=>`<li><b>${P[k][0]}</b>: ${P[k][1]}</li>`).join('')}</ul></div>`;
  return`<div class="px"><h2>Regras da sala</h2>
  <p class="lb">Tipo de bingo</p>${seg('tipo',[[75,'75 bolas'],[90,'90 bolas']],c.tipo)}
  <p class="lb">Cartelas por pessoa</p>${seg('cart',[1,2,3,4].map(n=>[n,n]),c.cart)}
  <p class="lb">Sorteio</p>${seg('auto',[[0,'Eu sorteio'],[4,'4 s'],[6,'6 s'],[9,'9 s']],c.auto)}
  <p class="lb">Prêmios da rodada</p>${Object.keys(P).map(k=>liga('pr',`<b>${P[k][0]}</b><small>${P[k][1]}</small>`,c.pr.includes(k),k)).join('')}
  <p class="lb">Anfitrião</p>${liga('canta','<b>Só cantar as bolas</b><small>você fica sem cartela</small>',S.canta===meuId)}</div>`;
}
function vLobby(){
  const eu=jogando(meuId);
  return vTopo()+`<div class="cols"><div>${vConv()}${vJogs()}</div><div>${vCfg()}
  ${eu?`<div class="px"><h2>${S.cfg.cart>1?'Suas cartelas':'Sua cartela'}</h2><div class="carts n${S.cfg.cart}">${cartelasDe(meuId).map(g=>vCart(g,S.cfg.tipo,{fixa:1})).join('')}</div>${b('troca',S.cfg.cart>1?'Trocar cartelas':'Trocar cartela','sec')}</div>`:''}</div></div>
  <div class="barra">${souHost()?b('comeca',JOG.length>1?'Começar a rodada':'Começar sozinho','gr'):'<p class="ce">Esperando o anfitrião começar…</p>'}</div>`;
}
function vPremios(){return`<div class="prem">${S.cfg.pr.map(k=>{const v=S.venc.filter(x=>x.k===k);return`<div class="${v.length?'ok':''}"><b>${pNome(S.cfg.tipo,k)}</b><small>${v.length?v.map(x=>esc(x.nome)).join(', '):'em jogo'}</small></div>`}).join('')}</div>`}
function vTab(){const t=S.cfg.tipo,s=new Set(S.bolas);
  return`<div class="px"><h2>Bolas sorteadas <span class="mut">${S.bolas.length} de ${t}</span></h2><div class="tab t${t}">${t===75?seq(0,4).map(l=>`<b class="c${l}">${LETRAS[l]}</b>`+seq(l*15+1,l*15+15).map(n=>`<span class="${s.has(n)?'c'+l+' on':''}">${n}</span>`).join('')).join(''):seq(1,90).map(n=>`<span class="${s.has(n)?'c'+corDe(n,90)+' on':''}">${n}</span>`).join('')}</div></div>`}
function vJogo(){
  const t=S.cfg.tipo,u=S.bolas[S.bolas.length-1],m=marcados(),eu=jogando(meuId),cs=eu?cartelasDe(meuId):[],h=souHost();
  const ab=premiosAbertos(S),pronto=ab.filter(k=>cs.some(g=>faltam(g,t,k,m)===0)),tr=Date.now()<trava;
  const acabou=S.bolas.length>=t;
  return vTopo()+vPremios()+`<div class="cols"><div>
  <div class="globo"><div class="ult" aria-live="polite">${u?bola(u,t,'gx '+(UI.nova?'cai':'')):'<span class="bola gx vazia"><b>?</b></span>'}</div>
   <div class="gi"><p class="cantado">${u?CANTO[u]||`Bola ${S.bolas.length} de ${t}`:'As bolas já vão sair'}</p><div class="hist">${S.bolas.slice(-6,-1).reverse().map(n=>bola(n,t,'pq')).join('')}</div></div></div>
  ${h?`<div class="ctl">${S.cfg.auto?b('pausa',S.pausa?'Continuar':'Pausar',S.pausa?'gr':'sec'):b('bola',acabou?'Todas saíram':'Sortear bola','gr','',acabou?'disabled':'')}${b('encerra',UI.conf==='enc'?'Encerrar mesmo?':'Encerrar rodada',UI.conf==='enc'?'pg':'sec')}</div>`:S.pausa?'<div class="faixa">Sorteio pausado pelo anfitrião.</div>':''}
  ${eu?`<div class="carts n${cs.length}">${cs.map((g,i)=>vCart(g,t,{m,tit:cs.length>1?'Cartela '+(i+1):''})).join('')}</div>`:'<div class="px ce"><p>Você está só cantando as bolas nesta rodada.</p></div>'}
  </div><div>${vTab()}${h?`<div class="px"><h2>Ritmo do sorteio</h2>${seg('auto',[[0,'Eu sorteio'],[4,'4 s'],[6,'6 s'],[9,'9 s']],S.cfg.auto)}</div>`:''}${vJogs()}${vOpc()}</div></div>
  <div class="barra">${`<div class="rxs">${REACOES.map((e,i)=>`<button type="button" data-a="rx" data-v="${i}" aria-label="Reagir com ${e}">${e}</button>`).join('')}</div>`}${eu?b('bingo',pede?'Conferindo…':pronto.length?`BINGO! ${pNome(t,pronto[pronto.length-1])}`:'BINGO!','bg '+(pronto.length&&!tr?'pr':''),'',tr||pede?'disabled':''):''}</div>`;
}
function vOpc(){return`<div class="px"><h2>Neste aparelho</h2>${liga('pauto','<b>Marcar sozinho</b><small>as casas se marcam quando a bola sai</small>',PREF.auto)}${liga('psom','<b>Sons</b>',PREF.som)}${window.speechSynthesis?liga('pvoz','<b>Cantar em voz alta</b><small>melhor em um aparelho só, se estiverem juntos</small>',vozOn()):''}</div>`}
function vFim(){
  const r=Object.entries(S.pontos).filter(x=>x[1]).sort((a,c)=>c[1]-a[1]),t=S.cfg.tipo;
  return vTopo()+`<div class="cols"><div><div class="px ce"><h2 class="gdt">Fim da rodada ${S.rod}</h2>${S.venc.length?`<ul class="vf">${S.cfg.pr.map(k=>{const v=S.venc.filter(x=>x.k===k);return`<li><small>${pNome(t,k)}</small><b>${v.length?v.map(x=>esc(x.nome)).join(' e '):'Ninguém levou'}</b></li>`}).join('')}</ul>`:'<p>Ninguém fechou nenhum prêmio desta vez.</p>'}<p class="mut">Saíram ${pl(S.bolas.length,'bola','bolas')}.</p></div>
  ${r.length?`<div class="px"><h2>Placar da sala</h2><ol class="plac">${r.slice(0,10).map(([id,n])=>`<li><span>${esc(nomeDe(id))}</span><b>${pl(n,'prêmio','prêmios')}</b></li>`).join('')}</ol></div>`:''}</div>
  <div>${jogando(meuId)?`<div class="px"><h2>Como você ficou</h2><div class="carts n${S.cfg.cart}">${cartelasDe(meuId).map(g=>vCart(g,t,{fixa:1,m:new Set(S.bolas)})).join('')}</div></div>`:''}${vTab()}</div></div>
  <div class="barra">${souHost()?b('nova','Nova rodada','gr'):'<p class="ce">Esperando o anfitrião abrir outra rodada…</p>'}${jogando(meuId)&&S.venc.some(v=>v.b===S.bolas.length)&&!S.venc.some(v=>v.id===meuId&&v.b===S.bolas.length)&&S.cfg.pr.some(k=>S.venc.some(v=>v.k===k&&v.b===S.bolas.length)&&cartelasDe(meuId).some(g=>faltam(g,t,k,new Set(S.bolas))===0))?b('bingo',pede?'Conferindo…':'Eu também fechei!','bg pr'):''}</div>`;
}
function vPop(){const{vs,meu,s}=UI.pop,set=new Set(s.bolas.slice(0,vs[0].b));
  return`<div class="pop" data-a="fecha" role="dialog" aria-label="Bingo"><div class="pc"><h2>${meu?'Você fez bingo!':'Bingo!'}</h2>${vs.map(v=>`<p><b>${esc(v.nome)}</b> levou <b>${pNome(s.cfg.tipo,v.k).toLowerCase()}</b></p>`).join('')}
  ${vCart(cartelasDe(vs[0].id,s)[vs[0].c]||cartelasDe(vs[0].id,s)[0],s.cfg.tipo,{fixa:1,m:set})}${b('fecha','Continuar','gr')}</div></div>`}
function vConvPop(){return`<div class="pop"><div class="pc cl">${vConv()}${b('conv','Fechar','sec')}</div></div>`}

let ultH='';
function render(){
  const h=(UI.tela==='capa'?vCapa():!S||recup?vEspera():S.fase==='lobby'?vLobby():S.fase==='jogo'?vJogo():vFim())+(UI.tela==='sala'&&S&&UI.pop?vPop():UI.tela==='sala'&&UI.conv&&(!S||S.fase!=='lobby')?vConvPop():'');
  UI.nova=0;if(h===ultH)return;ultH=h;
  const f=document.activeElement,k=f&&f.dataset&&f.dataset.a,v=k&&f.dataset.v,app=$('#app');
  const campos=[...app.querySelectorAll('input')].map(i=>[i.id,i.value,i===f]);
  app.innerHTML=h;
  if(UI.tela==='capa')campos.forEach(([id,val,foc])=>{const i=document.getElementById(id);if(i){i.value=val;if(foc)i.focus()}});
  if(k){const n=[...app.querySelectorAll(`[data-a="${k}"]`)].find(x=>x.dataset.v===v);if(n)n.focus({preventScroll:true})}
}
function pegaNome(){const n=limpaNome(($('#nome')||{}).value??PREF.nome);if(!n){aviso('Escreva o seu nome para entrar.');$('#nome')&&$('#nome').focus();return false}PREF.nome=n;salvaPref();return true}
function confirma(k,f){if(UI.conf===k){UI.conf='';f()}else{UI.conf=k;setTimeout(()=>{if(UI.conf===k){UI.conf='';render()}},3500)}}
const cfg=f=>muda(s=>{f(s.cfg,s);s.cfg=limpaCfg(s.cfg)});
let tRx=0;
function act(a,v){
  const lob=S&&S.fase==='lobby';
  if(a==='criar'){if(pegaNome())entra(novoCod(5),true)}
  else if(a==='entrar'){const c=limpaCod(v||($('#cod')||{}).value);if(c.length!==5)aviso('O código da sala tem 5 letras ou números.');else if(pegaNome())entra(c,false)}
  else if(a==='sair')confirma('sair',()=>{UI.conv=0;UI.pop=null;sai()});
  else if(a==='conv'){if(lob)aviso('O convite está logo abaixo.');UI.conv=UI.conv?0:1}
  else if(a==='share')navigator.share({title:'Bingo',text:'Bora jogar bingo? Entra na minha sala:',url:linkSala()}).catch(()=>{});
  else if(a==='copia'){const ok=()=>aviso('Link copiado. Agora é só colar na conversa.'),no=()=>prompt('Copie o link da sala:',linkSala());navigator.clipboard?navigator.clipboard.writeText(linkSala()).then(ok,no):no()}
  else if(a==='qr')UI.qr=!UI.qr;
  else if(a==='fecha')UI.pop=null;
  else if(a==='pauto'){PREF.auto=PREF.auto?0:1;if(!PREF.auto&&S){MARC.n=S.bolas.slice();LS.set('bingo_marc',MARC)}salvaPref()}
  else if(a==='psom'){PREF.som=PREF.som?0:1;salvaPref()}
  else if(a==='pvoz'){PREF.voz=vozOn()?0:1;salvaPref();if(!PREF.voz)speechSynthesis.cancel()}
  else if(!S||recup)return;
  else if(a==='troca'){if(lob){sal=sorteia(1e9);R.atualiza();som('marca')}}
  else if(a==='marca')marca(+v);
  else if(a==='bingo')bingo();
  else if(a==='rx'){if(Date.now()-tRx<700)return;tRx=Date.now();voa(REACOES[+v],PREF.nome);R.manda('rx',{i:+v,nome:PREF.nome})}
  else if(!souHost())return;
  else if(a==='tipo'){if(lob&&+v!==S.cfg.tipo)cfg(c=>{c.tipo=+v;c.pr=['linha','cheia']})}
  else if(a==='cart'){if(lob)cfg(c=>c.cart=+v)}
  else if(a==='auto'){prox=Date.now()+3000;cfg(c=>c.auto=+v)}
  else if(a==='pr'){if(lob){if(S.cfg.pr.length===1&&S.cfg.pr[0]===v)aviso('A rodada precisa de pelo menos um prêmio.');else cfg(c=>c.pr=c.pr.includes(v)?c.pr.filter(k=>k!==v):[...c.pr,v])}}
  else if(a==='canta'){if(lob)muda(s=>s.canta=s.canta===meuId?'':meuId)}
  else if(a==='passa')confirma('p'+v,()=>{muda(s=>{if(s.canta)s.canta=''});passa(v,1)});
  else if(a==='comeca'){if(S.canta===meuId&&JOG.length<2)aviso('Você só canta as bolas: espere alguém entrar para jogar.');else comeca()}
  else if(a==='pausa'){prox=Date.now()+1500;muda(s=>s.pausa=s.pausa?0:1)}
  else if(a==='bola'){if(!S.cfg.auto)sorteiaBola()}
  else if(a==='encerra')confirma('enc',()=>muda(s=>s.fase='fim'));
  else if(a==='nova'){if(S.fase==='fim')novaRodada()}
  render();
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;if(t.classList.contains('pop')&&e.target!==t)return;act(t.dataset.a,t.dataset.v)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cod')act('entrar','');else if(e.key==='Enter'&&e.target.id==='nome'){const p=$('.px .bt.gr');if(p)p.click()}else if(e.key==='Escape'&&(UI.pop||UI.conv)){UI.pop=null;UI.conv=0;render()}});

if(DEV)window.__bingo={act,S:()=>S,JOG:()=>JOG,id:meuId,cartelasDe,muda,faltam,recebe};
(()=>{const q=limpaCod(new URLSearchParams(location.search).get('sala'));if(q.length===5&&PREF.nome&&SS.get('bingo_sala')===q)entra(q,false);else render()})();
