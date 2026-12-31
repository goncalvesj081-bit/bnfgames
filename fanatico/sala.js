'use strict';
/* FANÁTICO · salas do Modo Live: o público joga pelo celular, em qualquer plataforma. Carregado depois do live.js.
   Só mensagens ao vivo (Supabase Realtime), nada é gravado. Dois canais por sala:
   bnf-live-COD    o streamer manda o estado e o público escuta;
   bnf-live-COD-v  o público manda resposta e só o streamer escuta (sem isso, cada resposta iria para a sala inteira).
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
  if(d.e==='oi'){if(!SL.t)SL.t=setTimeout(()=>{SL.t=null;slManda()},700)}else if(d.e==='c'&&(d.i===undefined||d.g===L.g&&+d.i===L.i))duChute('s:'+d.id,n,txt(d.tx,60))}
const slN=()=>`${SL.gente.size} ${SL.gente.size===1?'pessoa':'pessoas'} na sala`;
const slNomes=()=>{const l=[...SL.gente.values()];return l.slice(-14).map(n=>`<span>${esc(n)}</span>`).join('')+(l.length>14?`<span>mais ${l.length-14}</span>`:'')};
/* código curto de cada pessoa na classificação: o id dela não pode ir para a sala, senão alguém jogaria por outro */
const slCod=(id,g)=>hashS(id+':'+g).toString(36);
/* a resposta certa só vai para o público depois de revelada */
function slManda(){if(!SL.out)return;const d={e:'st',f:L.f,g:L.g||0};if(L.duel){if(L.R&&L.f!=='intro'){d.i=L.i;d.n=L.n;d.p=L.pts;d.s=duSeg();d.gd=L.f==='gol'?L.gd:0;d.du=duPub();d.du.h=L.R.s.map((s,i)=>s.a.map(a=>duCod(L.g,L.i+'.'+i,a)));if(L.todos){d.td=1;if(L.f!=='jogo'){const l=lvTop(300);d.tp=l.slice(0,3).map(x=>[x.n,x.p]);d.rk=l.map((x,i)=>[slCod(x.id.slice(2),L.g),x.p,i+1,x.rd|0]).filter((_,i)=>l[i].id.startsWith('s:'))}}}}SL.out.manda(d)}
const slQR=()=>{try{const q=qrcode(0,'M');q.addData(linkSala());q.make();return `<div class="qr">${q.createSvgTag({cellSize:4,margin:2,scalable:true})}</div>`}catch(e){return''}};

/* ---------- lado do público ---------- */
let P={f:'nome',cod:'',st:null,ac:0,feitas:{},on:false,av:''},pR=null,pT=null;
const cor6=x=>/^#[0-9a-f]{6}$/i.test(x)?x:'#888888',txt=(s,n)=>String(s==null?'':s).slice(0,n);
function limpaSt(d){const s={f:['conf','intro','jogo','gol','fim'].includes(d.f)?d.f:'conf',g:+d.g||0};if(d.du){const b=duLimpa(d.du);if(!b)return s;s.du=b;s.i=Math.max(0,Math.min(99,d.i|0));s.n=Math.max(1,Math.min(99,d.n|0));s.gd=['m','c'].includes(d.gd)?d.gd:0;s.p=[0,1].map(i=>Math.max(0,Math.min(999,(d.p||[])[i]|0)));s.t0=Date.now()-1000*Math.max(0,Math.min(120,+d.s||0));if(d.td){s.td=1;s.tp=(Array.isArray(d.tp)?d.tp:[]).slice(0,3).filter(Array.isArray).map(x=>({n:limpaN(x[0]),p:x[1]|0}));const m=(Array.isArray(d.rk)?d.rk:[]).find(x=>Array.isArray(x)&&x[0]===slCod(S.lv.vid,s.g));if(m)s.eu={p:m[1]|0,pos:Math.max(1,m[2]|0),rd:Math.max(0,m[3]|0)}}return s}return s}
function pEntra(){pSai();P.f='sala';P.on=false;if(!S.lv.vid)S.lv.vid=uid();salva();const k='bnf-live-'+P.cod;pR=RL.abre(k,pRecebe,ok=>{const a=P.on;P.on=ok;if(ok&&!a)pFala({e:'oi'}).catch(()=>{});render()});
  /* sem conexão ao vivo (sala lotada ou rede ruim), dá para votar olhando a live */
  pT=setTimeout(()=>{if(!P.st&&!P.on){P.f='cego';render()}},9000)}
function pSai(){clearTimeout(pT);if(pR)pR.sai();pR=null}
const pFala=d=>RL.solta('bnf-live-'+P.cod+'-v',{...d,id:S.lv.vid,n:S.lv.nome});
function pRecebe(d){if(UI.v!=='plat'||!d)return;if(d.e==='x'){P.st=null;P.f='fora';render();return}if(d.e!=='st')return;const s=limpaSt(d);P.f='sala';if(P.st&&P.st.g!==s.g||s.f==='intro'){P.ac=0;P.feitas={}}
  const velho=P.st;if(s.du){P.st=s;P.av='';const m=velho&&velho.g===s.g&&velho.i===s.i&&velho.f===s.f;if(!m){P.dm='';P.tx='';if(s.f==='gol')SOM[(s.td?s.eu&&s.eu.rd:s.gd==='c')?'gol':'no']()}
    /* não redesenha tudo: a pessoa pode estar digitando */const e=m&&document.getElementById('dub');if(e){duPlatP(s)}else render();return}P.st=s;P.av='';render()}
function vPlat(){tema(HOME);const s=P.st,cab=`<header class="topo"><button data-a="pFora" class="volta" aria-label="Sair da sala"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><b>Sala ${esc(P.cod)}</b>${btSom()}</header>`,fr=(h,p,x)=>`<div class="pmsg">${x||camisa(CCH,190)}<h1>${h}</h1><p>${p}</p></div>`;let m;
  if(P.f==='nome')m=`<div class="pmsg">${camisa(CCH,190)}<h1>Entre no jogo</h1><p>Escolha um nome e responda pelo celular.</p></div><form class="cartao" id="plf"><label class="busca">Seu nome<input id="pln" maxlength="16" autocomplete="off" placeholder="Aparece para todos" value="${esc(S.lv.nome||'')}"></label><button class="bt" type="submit">Entrar na sala</button><p class="aviso" role="status">${esc(P.av)}</p></form>`;
  else if(P.f==='fora')m=fr('A sala fechou','Valeu por jogar. Se ela abrir de novo, entre pelo mesmo link.');
  else if(P.f==='cego')m=`<div class="per"><h1>Jogue olhando a live</h1><p class="exp">A rodada não chegou aqui, mas a sua resposta vale. Escreva o que você acha que é.</p></div><form id="duv" class="busca"><div class="dvi"><input id="dvin" aria-label="Sua resposta" placeholder="Sua resposta" autocomplete="off" maxlength="30"><button class="bt" type="submit">Enviar</button></div></form><p class="aviso" id="dvm" role="status"></p>`;
  else if(!P.on&&!s)m=fr('Entrando','Conectando à sala.');
  else if(!s||s.f==='conf'||!s.du)m=fr(s&&s.f==='intro'?'Vai começar':'Você está dentro',s&&s.f==='intro'?'Fique de olho na primeira rodada.':'A partida já vai começar. Deixe esta tela aberta.');
  else if(s.f==='fim'&&s.td)m=`<div class="pmsg pfim"><h1>${s.eu?s.eu.pos===1?'Você venceu':s.eu.pos+'º lugar':'Fim de jogo'}</h1><p>${s.eu?mil(s.eu.p)+' pontos, ':''}${P.ac} ${P.ac===1?'resposta certa':'respostas certas'}.</p>${podio(s.tp.map((x,i)=>({...x,eu:s.eu&&s.eu.pos===i+1})))}</div>`;
  else if(s.f==='fim')m=fr(s.p[1]>s.p[0]?'O chat venceu':s.p[0]>s.p[1]?'O streamer venceu':'Empate',`Chat ${s.p[1]} a ${s.p[0]}. Seus acertos: ${P.ac}.`);
  else if(s.du)m=duPlat(s);
  return `<div class="lv plat">${cab}<main>${m}</main></div>`}
function pAbre(cod){P={f:'nome',cod,st:null,ac:0,feitas:{},on:false,av:''};UI.v='plat';UI.c=null;J=null}
Object.assign(AC_,{slNova(){slAbre(1)},slAbre(){slAbre()},slFecha(){S.lv.sala=0;salva();slFecha()},pFora(){pSai();history.replaceState(null,'',location.pathname+location.hash);AC_.home()}});
document.addEventListener('submit',e=>{if(e.target.id==='plf'){e.preventDefault();const n=limpaN(document.getElementById('pln').value);if(n.length<2){P.av='Use pelo menos 2 letras.';render();return}S.lv.nome=n;P.av='';pEntra();render()}
  else if(e.target.id==='hsf'){e.preventDefault();const c=limpaCod(document.getElementById('hsc').value);if(codOk(c)){pAbre(c);render()}else document.getElementById('hsm').textContent='O código tem 5 letras.'}});
addEventListener('pagehide',()=>{if(SL.out)SL.out.manda({e:'x'})});
/* entradas diretas: ?sala=CODIGO (público) e #live (streamer) */
{const c=limpaCod(new URLSearchParams(location.search).get('sala'));if(codOk(c)){pAbre(c);render()}}
