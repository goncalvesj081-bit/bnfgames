'use strict';
/* FANÁTICO · salas do Modo Live: o público vota pelo celular, em qualquer plataforma. Carregado depois do live.js.
   Só mensagens ao vivo (Supabase Realtime), nada é gravado. Dois canais por sala:
   bnf-live-COD    o streamer manda o estado e o público escuta;
   bnf-live-COD-v  o público manda voto e só o streamer escuta (sem isso, cada voto iria para a sala inteira).
   Qualquer um com o código pode mandar mensagem: tudo passa por limpeza antes de ir para a tela. */
const lib=(ok,src)=>ok()?Promise.resolve():new Promise((r,e)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=e;document.head.appendChild(s)});
const RL={
  cli(){return this.sb||(this.sb=window.supabase.createClient(window.BNF_SUPABASE_URL,window.BNF_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'bnf-live'}}))},
  /* escuta um canal; est(true/false) avisa se está no ar. Devolve {manda, sai} */
  abre(canal,msg,est){
    if(DEV){const b=new BroadcastChannel(canal);b.onmessage=e=>msg(e.data);const t=setTimeout(()=>est(true),20);return{manda:d=>b.postMessage(JSON.parse(JSON.stringify(d))),sai(){clearTimeout(t);b.close()}}}
    let ch=null,vivo=true,ok=false,caiu=Date.now();const liga=async()=>{const v=ch;ch=null;caiu=Date.now();try{await lib(()=>window.supabase,'./bingo/lib/supabase.js');if(v)await RL.cli().removeChannel(v)}catch(e){}if(!vivo||!window.supabase)return;
      const c=ch=RL.cli().channel(canal,{config:{broadcast:{self:false}}});c.on('broadcast',{event:'m'},({payload:p})=>{if(c===ch&&p)msg(p)});c.subscribe(s=>{if(c!==ch)return;ok=s==='SUBSCRIBED';if(!ok)caiu=Date.now();est(ok)})};liga();
    const t=setInterval(()=>{if(!ok&&Date.now()-caiu>10000){est(false);liga()}},2000);
    return{manda(d){if(ch&&ok)ch.send({type:'broadcast',event:'m',payload:d})},sai(){vivo=false;clearInterval(t);if(ch)RL.cli().removeChannel(ch);ch=null}}},
  /* manda sem entrar no canal */
  async solta(canal,d){if(DEV){const b=new BroadcastChannel(canal);b.postMessage(d);setTimeout(()=>b.close(),50);return}
    const r=await fetch(window.BNF_SUPABASE_URL+'/realtime/v1/api/broadcast',{method:'POST',headers:{'content-type':'application/json',apikey:window.BNF_SUPABASE_ANON_KEY},body:JSON.stringify({messages:[{topic:canal,event:'m',payload:d,private:false}]})});if(!r.ok)throw Error(r.status)}
};
const limpaCod=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),codOk=s=>/^[A-Z0-9]{5}$/.test(s);
const limpaN=s=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
const linkSala=()=>location.href.split(/[?#]/)[0]+'?sala='+S.lv.cod+(DEV?'#dev':'');

/* ---------- lado do streamer ---------- */
let SL={ok:false,gente:new Map(),out:null,ent:null,t:null};
const slOn=()=>!!SL.ent;
function slAbre(novo){slFecha();if(novo||!codOk(S.lv.cod)){const a=new Uint32Array(5);crypto.getRandomValues(a);S.lv.cod=[...a].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[x%24]).join('')}S.lv.sala=1;salva();SL.gente=new Map();
  const k='bnf-live-'+S.lv.cod;SL.out=RL.abre(k,()=>{},()=>slManda());SL.ent=RL.abre(k+'-v',slRecebe,ok=>{if(SL.ok!==ok){SL.ok=ok;lvAviso()}});
  lib(()=>window.qrcode,'./bingo/lib/qrcode.js').then(()=>{if(UI.v==='live'&&L.f==='conf')render()},()=>{})}
function slFecha(){clearTimeout(SL.t);if(SL.out){SL.out.manda({e:'x'});const o=SL.out,e=SL.ent;setTimeout(()=>{o.sai();e.sai()},150)}SL={ok:false,gente:new Map(),out:null,ent:null,t:null}}
function slRecebe(d){if(!d||!/^[\w-]{8,40}$/.test(d.id))return;const n=limpaN(d.n)||'Torcedor';if(SL.gente.size<5000||SL.gente.has(d.id))SL.gente.set(d.id,n);const e=document.getElementById('sln');if(e){e.textContent=slN();document.getElementById('slg').innerHTML=slNomes()}
  if(d.e==='oi'){if(!SL.t)SL.t=setTimeout(()=>{SL.t=null;slManda()},700)}else if(d.e==='v')lvVoto('s:'+d.id,n,+d.v,d.i===undefined?null:d.g===L.g&&+d.i===L.i&&+d.x===L.et)}
const slN=()=>`${SL.gente.size} ${SL.gente.size===1?'pessoa':'pessoas'} na sala`;
const slNomes=()=>{const l=[...SL.gente.values()];return l.slice(-14).map(n=>`<span>${esc(n)}</span>`).join('')+(l.length>14?`<span>mais ${l.length-14}</span>`:'')};
/* código curto de cada pessoa na classificação: o id de voto não pode ir para a sala, senão alguém votaria por outro */
const slCod=(id,g)=>hashS(id+':'+g).toString(36);
/* a resposta certa só vai para o público depois de revelada */
function slManda(){if(!SL.out)return;const d={e:'st',f:L.f,g:L.g||0};if(L.q&&L.f!=='intro'){const q=L.q[L.i];d.i=L.i;d.n=L.n;d.p=L.pts;d.at=S.lv.at;d.t=S.lv.t;d.s=(Date.now()-L.t0)/1000;d.q={k:q.k,t:q.t,o:q.o};if(q.d)d.q.d=q.d;if(q.m)d.q.m=q.m;if(q.p)d.q.p=q.p;if(q.e)d.q.e=q.e;if(q.b)d.q.b=q.b;if(L.mv)d.mv=[L.mv.d,L.mv.gol];if(q.k==='camisa')d.q.cm=[q.cl.c1,q.cl.c2,q.cl.pad];if(q.k==='mapa')d.q.mp=[q.cl.lat,q.cl.lng];if(L.f==='res'||L.f==='fim')d.r={c:q.c,w:q.w,ch:L.r.okC};d.x=L.et;if(L.f==='perg'&&L.fch)d.f='espera';if(L.f==='esc'){const c=L.es.q==='c';d.t=L.es.t;d.q={k:'esc',t:c?'Qual armadilha para o streamer?':'O streamer está escolhendo a rodada',o:c?L.es.o.map(k=>ARMT[k][0]):[],ds:c?L.es.o.map(k=>ARMT[k][1]):[]}}else if(!L.todos){const v=[];if(L.tr&&(L.f==='perg'||L.f==='espera'))v.push(ARMT[L.tr].join(': '));if(L.gv)v.push(ARMT.gol.join(': '));d.av=v}if(L.todos){d.td=1;if(d.r){const l=lvTop(300);d.tp=l.slice(0,3).map(x=>[x.n,x.p]);d.rk=l.filter(x=>x.id.startsWith('s:')).map(x=>[slCod(x.id.slice(2),L.g),x.p,l.indexOf(x)+1])}}}SL.out.manda(d)}
const slQR=()=>{try{const q=qrcode(0,'M');q.addData(linkSala());q.make();return `<div class="qr">${q.createSvgTag({cellSize:4,margin:2,scalable:true})}</div>`}catch(e){return''}};

/* ---------- lado do público ---------- */
let P={f:'nome',cod:'',st:null,meu:{},ac:0,feitas:{},on:false,av:''},pR=null,pT=null;
const cor6=x=>/^#[0-9a-f]{6}$/i.test(x)?x:'#888888',txt=(s,n)=>String(s==null?'':s).slice(0,n);
function limpaSt(d){const s={f:['conf','intro','esc','perg','espera','res','fim'].includes(d.f)?d.f:'conf',g:+d.g||0};if(!d.q||typeof d.q!=='object')return s;const q=d.q;s.i=Math.max(0,Math.min(99,d.i|0));s.n=Math.max(1,Math.min(99,d.n|0));s.at=Math.max(0,Math.min(20,+d.at||0));s.t=Math.max(5,Math.min(60,+d.t||20));s.t0=Date.now()-1000*Math.max(0,Math.min(60,+d.s||0));if(d.td){s.td=1;s.tp=(Array.isArray(d.tp)?d.tp:[]).slice(0,3).filter(Array.isArray).map(x=>({n:limpaN(x[0]),p:x[1]|0}));const m=(Array.isArray(d.rk)?d.rk:[]).find(x=>Array.isArray(x)&&x[0]===slCod(S.lv.vid,s.g));if(m)s.eu={p:m[1]|0,pos:Math.max(1,m[2]|0)}}
  s.x=d.x|0;s.av=(Array.isArray(d.av)?d.av:[]).slice(0,2).map(x=>txt(x,90));s.p=[0,1].map(i=>Math.max(0,Math.min(999,(d.p||[])[i]|0)));
  s.q={t:txt(q.t,200),o:(Array.isArray(q.o)?q.o:[]).slice(0,4).map(o=>txt(o,60))};if(Array.isArray(q.d))s.q.d=q.d.slice(0,5).map(x=>txt(x,120));if(Array.isArray(q.m)&&q.m.length===12&&q.m.every(x=>/^[.#a-z]{12}$/.test(x)))s.q.m=q.m;if(/^[A-Z_]{3,12}$/.test(q.p))s.q.p=q.p;if(Array.isArray(q.e)&&q.e.length===11&&q.e.every(x=>Array.isArray(x)&&Number.isFinite(x[1])&&Number.isFinite(x[2])))s.q.e=q.e.map(x=>[txt(x[0],30),x[1],x[2]]);if(Array.isArray(q.ds))s.q.ds=q.ds.slice(0,3).map(x=>txt(x,90));if(q.b)s.q.b=txt(q.b,120);if(Array.isArray(d.mv))s.mv=[Math.sign(d.mv[0])||0,Math.sign(d.mv[1])||0];if(Array.isArray(q.cm))s.q.cm={c1:cor6(q.cm[0]),c2:cor6(q.cm[1]),pad:'vhdbtl'.includes(q.cm[2])&&String(q.cm[2]).length===1?q.cm[2]:'l'};if(Array.isArray(q.mp)&&q.mp.every(Number.isFinite))s.q.mp=[+q.mp[0],+q.mp[1]];
  if(d.r&&typeof d.r==='object')s.r={c:Math.max(0,Math.min(3,d.r.c|0)),w:txt(d.r.w,300),ch:!!d.r.ch};return s}
function pEntra(){pSai();P.f='sala';P.on=false;if(!S.lv.vid)S.lv.vid=uid();salva();const k='bnf-live-'+P.cod;pR=RL.abre(k,pRecebe,ok=>{const a=P.on;P.on=ok;if(ok&&!a)pFala({e:'oi'}).catch(()=>{});render()});
  /* sem conexão ao vivo (sala lotada ou rede ruim), dá para votar olhando a live */
  pT=setTimeout(()=>{if(!P.st&&!P.on){P.f='cego';render()}},9000)}
function pSai(){clearTimeout(pT);clearTimeout(P.rt);if(pR)pR.sai();pR=null}
const pFala=d=>RL.solta('bnf-live-'+P.cod+'-v',{...d,id:S.lv.vid,n:S.lv.nome});
function pRecebe(d){if(UI.v!=='plat'||!d)return;if(d.e==='x'){P.st=null;P.f='fora';render();return}if(d.e!=='st')return;const s=limpaSt(d);clearTimeout(P.rt);P.f='sala';if(P.st&&P.st.g!==s.g||s.f==='intro'){P.meu={};P.ac=0;P.feitas={}}
  /* pergunta trocada pela carta: o voto antigo não vale */if(s.f==='perg'&&P.mx!==s.x){P.mx=s.x;delete P.meu[s.i]}
  if(s.r&&P.meu[s.i]===s.r.c&&!P.feitas[s.i]){P.feitas[s.i]=1;P.ac++}
  /* a live chega atrasada: segura o resultado para o celular não contar antes */
  const velho=P.st;if(s.f==='res'&&s.at&&velho&&velho.g===s.g&&velho.i===s.i&&(velho.f==='perg'||velho.f==='espera')){velho.f='espera';render();P.rt=setTimeout(()=>{P.st=s;pSom(s);render()},s.at*1000);return}P.st=s;P.av='';if(!velho||velho.f!==s.f)pSom(s);render()}
const pSom=s=>{if(s.f==='res'&&P.meu[s.i]!==undefined)SOM[P.meu[s.i]===s.r.c?'ok':'no']()};
async function pVota(v){const s=P.st,cego=P.f==='cego';if(!cego&&(!s||s.f!=='perg'&&s.f!=='esc'))return;const es=!cego&&s.f==='esc';if(cego)P.cg=v;else if(es)P.es=[s.x,v];else P.meu[s.i]=v;P.av='';SOM.tap();try{await pFala(cego?{e:'v',v}:{e:'v',v,i:s.i,g:s.g,x:s.x})}catch(e){if(cego)P.cg=null;else if(es)P.es=null;else delete P.meu[s.i];P.av='O voto não foi. Toque de novo.'}if(UI.v==='plat')render()}
function vPlat(){tema(HOME);const s=P.st,cab=`<header class="topo"><button data-a="pFora" class="volta" aria-label="Sair da sala"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><b>Sala ${esc(P.cod)}</b>${btSom()}</header>`,fr=(h,p,x)=>`<div class="pmsg">${x||camisa(CCH,190)}<h1>${h}</h1><p>${p}</p></div>`;let m;
  if(P.f==='nome')m=`<div class="pmsg">${camisa(CCH,190)}<h1>Entre no jogo</h1><p>Escolha um nome e responda pelo celular.</p></div><form class="cartao" id="plf"><label class="busca">Seu nome<input id="pln" maxlength="16" autocomplete="off" placeholder="Aparece para todos" value="${esc(S.lv.nome||'')}"></label><button class="bt" type="submit">Entrar na sala</button><p class="aviso" role="status">${esc(P.av)}</p></form>`;
  else if(P.f==='fora')m=fr('A sala fechou','Valeu por jogar. Se ela abrir de novo, entre pelo mesmo link.');
  else if(P.f==='cego')m=`<div class="per"><h1>Vote olhando a live</h1><p class="exp">A pergunta não chegou aqui, mas o seu voto vale. Toque na letra.</p></div><div class="lops gr">${[0,1,2,3].map(i=>`<button data-a="pV" data-v="${i}" class="${P.cg===i?'on':''}"><b>${'ABCD'[i]}</b></button>`).join('')}</div>`;
  else if(!P.on&&!s)m=fr('Entrando','Conectando à sala.');
  else if(!s||s.f==='conf'||!s.q)m=fr(s&&s.f==='intro'?'Vai começar':'Você está dentro',s&&s.f==='intro'?'Fique de olho na primeira pergunta.':'A partida já vai começar. Deixe esta tela aberta.');
  else if(s.f==='fim'&&s.td)m=`<div class="pmsg pfim"><h1>${s.eu?s.eu.pos===1?'Você venceu':s.eu.pos+'º lugar':'Fim de jogo'}</h1><p>${s.eu?mil(s.eu.p)+' pontos, ':''}${P.ac} de ${s.n} certas.</p>${podio(s.tp.map((x,i)=>({...x,eu:s.eu&&s.eu.pos===i+1})))}</div>`;
  else if(s.f==='fim')m=fr(s.p[1]>s.p[0]?'O chat venceu':s.p[0]>s.p[1]?'O streamer venceu':'Empate',`Você acertou ${P.ac} de ${s.i+1}. Chat ${s.p[1]} a ${s.p[0]}.`);
  else if(s.f==='esc'){const me=P.es&&P.es[0]===s.x?P.es[1]:-1;m=s.q.o.length?`<div class="per"><p>Vez do chat</p><h1>${esc(s.q.t)}</h1></div><div class="pbar" aria-hidden="true"><i style="--t:${s.t}s;animation-delay:-${((Date.now()-s.t0)/1000).toFixed(2)}s"></i></div><div class="lops esc">${s.q.o.map((o,i)=>`<button data-a="pV" data-v="${i}" aria-pressed="${me===i}" class="${me===i?'on':''}"><b>${'ABC'[i]}</b><span>${esc(o)}<small>${esc((s.q.ds||[])[i]||'')}</small></span></button>`).join('')}</div><p class="aviso" role="status">${esc(P.av)||(me>=0?'Voto enviado. Dá para trocar.':'A mais votada vale na próxima pergunta.')}</p>`:fr(esc(s.q.t),'Na próxima, quem decide é o chat.')}
  else{const r=s.f==='res'?s.r:null,me=P.meu[s.i];m=`<div class="per"><p>${s.i>=s.n?'Gol de ouro':`Pergunta ${s.i+1} de ${s.n}`}</p>${r?`<h1>${me===undefined?'Você não votou':me===r.c?'Você acertou':'Você errou'}</h1><p class="exp">${esc(r.w)}</p>`:`<h1>${esc(s.q.t)}</h1>${s.q.b?`<p>${esc(s.q.b)}</p>`:''}${s.av.map(x=>`<p class="pav">${esc(x)}</p>`).join('')}`}</div>${s.f==='perg'?`<div class="pbar" aria-hidden="true"><i style="--t:${s.t}s;animation-delay:-${((Date.now()-s.t0)/1000).toFixed(2)}s"></i></div>`:''}
    ${!r&&s.q.d?lvPistas(s.q.d,s.t,(Date.now()-s.t0)/1000):''}
    ${!r&&(s.q.m||s.q.p||s.q.e)?`<div class="vis vd3">${lvDes(s.q,s.t,(Date.now()-s.t0)/1000)}</div>`:''}${!r&&s.q.cm?`<div class="vis vc">${camisa(s.q.cm,200)}</div>`:''}${!r&&s.q.mp?(()=>{const[x,y]=mapXY(...s.q.mp);return `<div class="vis vm" aria-hidden="true">${mapa({mais:`<circle class="onda" cx="${x}" cy="${y}" r="20"/><circle class="pino" cx="${x}" cy="${y}" r="15"/>`}).replace(/ tabindex="0" role="button"/g,'').replace(/data-a="uf"/g,'')}</div>`})():''}
    <div class="lops">${s.q.o.map((o,i)=>`<button data-a="pV" data-v="${i}" ${s.f==='perg'?'':'disabled'} aria-pressed="${me===i}" class="${r?(i===r.c?'certa':me===i?'errada':'apaga'):me===i?'on':''}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>
    <p class="aviso" role="status">${esc(P.av)||(s.f==='espera'?'Tempo encerrado. Já sai a resposta.':r&&s.td?(s.eu?`Você está em ${s.eu.pos}º, com ${mil(s.eu.p)} pontos.`:'Você ainda não pontuou.'):r?`${s.mv?s.mv[1]<0?'GOL do chat! ':s.mv[1]>0?'Gol do streamer. ':s.mv[0]<0?'O chat avançou. ':s.mv[0]>0?'O streamer avançou. ':'':''}Chat ${s.p[1]} a ${s.p[0]} · seus acertos: ${P.ac}`:me!==undefined?'Resposta enviada. Dá para trocar.':'Toque na resposta.')}</p>`}
  return `<div class="lv plat">${cab}<main>${m}</main></div>`}
function pAbre(cod){P={f:'nome',cod,st:null,meu:{},ac:0,feitas:{},on:false,av:''};UI.v='plat';UI.c=null;J=null}
Object.assign(AC_,{slNova(){slAbre(1)},slAbre(){slAbre()},slFecha(){S.lv.sala=0;salva();slFecha()},pV(v){pVota(+v)},pFora(){pSai();history.replaceState(null,'',location.pathname+location.hash);AC_.home()}});
document.addEventListener('submit',e=>{if(e.target.id==='plf'){e.preventDefault();const n=limpaN(document.getElementById('pln').value);if(n.length<2){P.av='Use pelo menos 2 letras.';render();return}S.lv.nome=n;P.av='';pEntra();render()}
  else if(e.target.id==='hsf'){e.preventDefault();const c=limpaCod(document.getElementById('hsc').value);if(codOk(c)){pAbre(c);render()}else document.getElementById('hsm').textContent='O código tem 5 letras.'}});
addEventListener('pagehide',()=>{if(SL.out)SL.out.manda({e:'x'})});
/* entradas diretas: ?sala=CODIGO (público) e #live (streamer) */
{const c=limpaCod(new URLSearchParams(location.search).get('sala'));if(codOk(c)){pAbre(c);render()}}
