'use strict';
/* FANÁTICO · Modo Live: streamer contra o chat. O público vota numa sala (sala.js) ou no chat da Twitch. Carregado depois do telas.js.
   O chat da Twitch é lido direto do navegador, sem login e sem servidor nosso (conexão anônima, só leitura); nada do chat é guardado.
   L.f: conf (opções), intro (contagem), perg (votação), espera (votos atrasados do chat), res (resposta), fim */
const LV0={canal:'',n:10,t:20,at:5,tema:'BR',cam:'',ct:'m',cod:'',sala:0,nome:'',vid:'',modo:'chat'};
S.lv=Object.assign({},LV0,S.lv);
let L={f:'conf'},lvT=null;
const lvC=()=>TW.st==='on';

/* ---------- chat da Twitch ---------- */
const TW={ws:null,st:'off',canal:'',msgs:0,tent:0,rel:null};
const limpaCanal=s=>String(s).trim().toLowerCase().replace(/^(https?:\/\/)?(www\.|m\.)?twitch\.tv\//,'').replace(/^[@#]/,'').split(/[/?\s]/)[0];
function twSai(){clearTimeout(TW.rel);const w=TW.ws;TW.ws=null;TW.st='off';if(w)try{w.close()}catch(e){}}
function twEntra(canal){twSai();TW.canal=canal;TW.st='indo';TW.msgs=0;let w;try{w=new WebSocket('wss://irc-ws.chat.twitch.tv:443')}catch(e){TW.st='erro';return}TW.ws=w;
  TW.rel=setTimeout(()=>{if(TW.ws===w&&TW.st==='indo'){twSai();TW.st='erro';lvAviso()}},9000);
  w.onopen=()=>{w.send('CAP REQ :twitch.tv/tags twitch.tv/commands');w.send('NICK justinfan'+(10000+Math.floor(Math.random()*80000)));w.send('JOIN #'+canal)};
  w.onmessage=e=>{if(TW.ws!==w)return;for(const l of String(e.data).split('\r\n')){if(l.startsWith('PING')){w.send('PONG'+l.slice(4));continue}
    if(/ ROOMSTATE #/.test(l)&&TW.st!=='on'){clearTimeout(TW.rel);TW.st='on';TW.tent=0;lvAviso();continue}
    const m=l.match(/^(?:@(\S+) )?:([^!\s]+)!\S+ PRIVMSG #\S+ :(.*)$/);if(m){const n=(m[1]||'').match(/(?:^|;)display-name=([^;]*)/);lvMsg(m[2],n&&n[1].replace(/\\s/g,' ').trim()||m[2],m[3])}}};
  /* caiu no meio: tenta voltar sozinho, sem parar a partida */
  w.onclose=()=>{if(TW.ws!==w)return;clearTimeout(TW.rel);TW.ws=null;const on=TW.st==='on'||TW.tent>0;TW.st=on&&TW.tent<6?'indo':'erro';lvAviso();if(on&&TW.tent++<6)setTimeout(()=>{if(!TW.ws&&TW.st==='indo'){const k=TW.tent;twEntra(canal);TW.tent=k}},1000*TW.tent)}}
/* só vale mensagem que seja apenas a letra ou o número; cada pessoa tem um voto e pode trocar */
function lvMsg(id,nome,txt){TW.msgs++;const m=txt.trim().match(/^!?([a-d1-4])[.!)]*$/i);if(m)lvVoto('t:'+id,nome.slice(0,25),'ABCD1234'.indexOf(m[1].toUpperCase())%4,null)}
/* certo: true voto desta pergunta, false de outra, null não dá para saber (aí o começo é ignorado, por causa do atraso da live) */
function lvVoto(id,n,v,certo){const es=L.f==='esc';if(es?L.es.q!=='c':L.f!=='perg'&&L.f!=='espera'||L.fch)return;if(!L.chat||certo===false||certo===null&&Date.now()-L.t0<S.lv.at*(es||L.i%2?900:500))return;
  if(v>=0&&v<(es?L.es:L.q[L.i]).o.length&&Number.isInteger(v)&&(L.votos.size<20000||L.votos.has(id))){const a=L.votos.get(id);L.votos.set(id,{n,v,s:a&&a.v===v?a.s:Date.now()-L.t0});if(L.todos)lvTodosJa()}}
/* todos contra todos: se a sala inteira já respondeu, não precisa esperar o relógio */
function lvTodosJa(){if(L.f==='perg'&&L.me!==null&&!lvC()&&L.votos.size>SL.gente.size){lvRevela();if(UI.v==='live')render()}}

/* ---------- perguntas ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),dcor=(a,b)=>Math.hypot(...rgb(a).map((x,i)=>x-rgb(b)[i]));
const parecida=(a,b)=>Math.min(dcor(a.c1,b.c1)+dcor(a.c2,b.c2),dcor(a.c1,b.c2)+dcor(a.c2,b.c1))<190;
const LQ={
  camisa(P,c){const e=mix(P.filter(x=>x!==c&&!parecida(x,c))).slice(0,3);if(e.length<3)return;return{k:'camisa',cl:c,t:'De quem é esta camisa?',...alt(c.n,e.map(x=>x.n)),w:`É a camisa ${doC(c)}.`}},
  mapa(P,c){const e=unicos(P.filter(x=>x!==c&&km(x,c)>300),x=>x.n,3);if(e.length<3)return;return{k:'mapa',cl:c,t:'Que clube joga nesta cidade?',...alt(c.n,e),w:`${OC(c)} é de ${c.cid}, ${UFN[c.uf]}.`}},
  antigo(P,c){const e=unicos(P.filter(x=>x.ano>c.ano+1),x=>x.n,3);if(e.length<3)return;return{k:'antigo',t:'Qual destes clubes nasceu primeiro?',...alt(c.n,e),w:`${OC(c)} é de ${c.ano}.`}},
  dica(P,c){if(!c.mas||!c.ap||letras(c.ap).includes(letras(c.n))||letras(c.n).includes(letras(c.ap)))return;const e=unicos(P.filter(x=>x.uf!==c.uf&&x.ano!==c.ano&&!masOk(c,x.mas||'')&&x.ap!==c.ap),x=>x.n,3);if(e.length<3)return;return{k:'dica',cl2:c,t:'Quem sou eu?',d:pistas(c),...alt(c.n,e),w:`É ${oC(c)}, de ${c.cid}.`}},
  intruso(P,c){const sf=x=>!/-[A-Z]{2}$/.test(x.n),u=pick([...new Set(P.map(x=>x.uf))].filter(u=>u!==c.uf&&P.filter(x=>x.uf===u&&sf(x)).length>2));if(!u||!sf(c))return;return{k:'intruso',cl2:c,t:'Três são do mesmo estado. Qual é o intruso?',...alt(c.n,unicos(P.filter(x=>x.uf===u&&sf(x)),x=>x.n,3)),w:`${c.n}: ${UFN[c.uf]}. Os outros: ${UFN[u]}.`}},
  perg(P,c){const q=PG[pick(['ap','mas','est','ano','cid','viz','longe'])](c);return q&&{k:'perg',cl2:c,...q}}
};
/* tema é BR, A ou o nome de um clube. Clube completo: vários tipos de pergunta; os outros usam o gerador do Caldeirão */
/* rodadas com desenho: mosaico que sobe aos poucos, palavra que ganha letras e time com um buraco. us guarda o que já saiu na partida */
const lvMos=(l,us)=>{const o=mix(l),k=o.find(x=>!us.includes(x))||o[0];us.push(k);return{k:'mosa',t:'Que desenho está subindo?',m:MOS[k],...alt(MOSN[k],mix(Object.keys(MOSN)).filter(x=>x!==k&&!(['camisa','manto'].includes(x)&&['camisa','manto'].includes(k))).slice(0,3).map(x=>MOSN[x])),w:`É ${MOSN[k][0].toLowerCase()+MOSN[k].slice(1)}.`}};
function lvPal(l,pool,us){for(const[w,d]of mix(l)){if(us.includes(w))continue;const o=mix([...new Set(pool)].filter(x=>x!==w&&x.length===w.length&&!l.some(y=>y[0]===x&&y[1]===d)));
  for(let g=0;g<12;g++){const v=mix([...w].map((_,i)=>i)).slice(0,Math.ceil(w.length*.45)),e=o.filter(x=>v.some(i=>x[i]!==w[i])).slice(0,3);if(e.length<3)continue;us.push(w);return{k:'pal',t:d+'.',p:[...w].map((x,i)=>v.includes(i)?x:'_').join(''),...alt(w,e),w:`A palavra era ${w}.`}}}}
const lvEscala=(X,us)=>{const e=mix(X.escal).find(x=>!us.includes(x))||X.escal[0],i=1+Math.floor(RND()*10);us.push(e);return{k:'escala',t:'Quem falta neste time?',b:`${e.t}: ${e.s2}`,e:e.s.map((s,j)=>[j===i?'':s[1],Math.round(8+(90-s[3])*1.1),s[2]]),...alt(e.s[i][1],mix(e.f).slice(0,3)),w:`${e.s[i][1]} começou aquele jogo.`}};
const lvOrdem=(X,us)=>{const l=mix(X.ev.filter(x=>!/\d{4}/.test(x[1])&&!us.includes(x))),r=[];for(const x of l)if(r.length<4&&r.every(y=>Math.abs(y[0]-x[0])>2))r.push(x);if(r.length<4)return;us.push(...r);r.sort((a,b)=>a[0]-b[0]);return{k:'ordem',t:'O que aconteceu primeiro?',...alt(r[0][1],r.slice(1).map(x=>x[1])),w:`Foi em ${r[0][0]}. Depois: ${r.slice(1).map(x=>x[0]).join(', ')}.`}};
let lvPool=null;const lvPals=()=>lvPool||(lvPool=CLUBES.flatMap(c=>palavras(c).map(x=>x[0])));
const lvPalC=(c,us)=>lvPal(palavras(c).filter(x=>/^(Mascote|Tem no)/.test(x[1])&&x[1].endsWith(doC(c))),lvPals(),us),MOSG=['bola','taca','camisa','estrela','coracao','apito','bandeira','trave','luva','chuteira'];
function lvClube(c,n){const X=COMPLETO[c.n],r=[],vis=[],us=[];
  if(X){const P=inedito(c.n,'perg',X.perg,n).map(q=>({k:'perg',t:q[0],...alt(q[1],q[2]),w:q[3]})),Q=inedito(c.n,'lvq',X.quem,Math.ceil(n/4)),tp=['perg','escala','pal','quem','mosa','perg','ordem','escala','perg','fora','pal','quem'];
    for(let i=0;i<n;i++){const k=tp[i%12];let q=null;if(k==='mosa')q=lvMos(X.mos,us);else if(k==='pal')q=lvPal(X.pal,X.pal.map(x=>x[0]).concat(X.caca),us);else if(k==='escala')q=lvEscala(X,us);else if(k==='ordem')q=lvOrdem(X,us);else if(k==='quem'){const x=Q.pop();q=x&&{k:'dica',t:'Quem sou eu?',d:x.p.slice(1),...alt(x.n,mix(X.quem.filter(y=>y!==x&&!y.p.some(z=>x.p.includes(z))).map(y=>y.n)).slice(0,3)),w:`É ${x.n}.`}}
      else if(k!=='perg'){let g=0;do q={k:'perg',...CQ[k](X,c,2)};while(++g<40&&(r.some(z=>z.w===q.w)||new Set(q.o).size!==4))}r.push(q||P.pop())}return r}
  let g=0;while(r.length<n&&g++<600){const z=g<40&&r.length%3===2?(r.length%2?lvMos(MOSG,us):lvPalC(c,us)):0;if(z){r.push(z);continue}const q=cPerg(c,6,vis);if(q&&q.o.length===4)r.push({k:'perg',cl2:c,...q})}return r}
function lvPerguntas(tema,n){const tc=clube(tema);if(tc)return lvClube(tc,n);
  const P=CLUBES.filter(c=>(tema==='A'?'A':'AB').includes(c.d)),r=[],v=[],us=[];let ks=[],g=0;while(r.length<n&&g++<900){if(!ks.length)ks=mix(['camisa','perg','mapa','pal','antigo','mosa','dica','intruso']);const c=pick(P);if(v.includes(c.n)&&g<400)continue;const q=ks[0]==='mosa'?lvMos(MOSG,us):ks[0]==='pal'?lvPalC(c,us):LQ[ks[0]](P,c);if(q){r.push(q);v.push(c.n);ks.shift()}}return r}

/* ---------- partida ---------- */
const vale=()=>L.todos&&L.i===L.q.length-1?2:1;
function lvComeca(){const td=S.lv.modo==='todos';L={f:'intro',g:Date.now(),n:S.lv.n,pos:0,de:0,dono:1,q:lvPerguntas(S.lv.tema,S.lv.n+(td?0:LVO+4)),et:0,ct:{tro:1,gol:1,api:1,var:1},i:0,pts:[0,0],ac:0,todos:S.lv.modo==='todos',chat:lvC()||slOn(),gente:new Map(),t0:Date.now(),h:[]};clearInterval(lvT);lvT=setInterval(lvTique,120);slManda()}
function lvAbre(){if(L.mv&&L.mv.gol)L.pos=0;L.de=L.pos;L.mv=null;L.me=null;L.tr=null;L.gv=0;
  if(!L.todos&&!lvOuro()){if(L.i%2){const o=ARM.filter(k=>k!=='gol'||!lvReta()).filter(k=>k!=='dup'||L.chat);if(L.chat)return lvEsc('c',o);L.tr=pick(o)}
    else{const o=mix([...new Set(L.q.slice(L.i).map(q=>q.k))]).slice(0,3);if(o.length>1)return lvEsc('m',o)}}lvPerg()}
/* antes da pergunta alguém decide: nas ímpares você escolhe o tipo da rodada, nas pares o chat vota numa armadilha. No gol de ouro, ninguém */
function lvEsc(q,o){L.f='esc';L.es={q,o,t:q==='c'?10+S.lv.at:15};L.et++;L.votos=new Map();L.t0=Date.now();L.novo=1;slManda()}
function lvEscolhe(i){const e=L.es;if(L.f!=='esc'||!e.o[i])return;if(e.q==='c')L.tr=e.o[i];else{const j=L.q.findIndex((q,z)=>z>=L.i&&q.k===e.o[i]);[L.q[L.i],L.q[j]]=[L.q[j],L.q[L.i]]}lvPerg()}
function lvEscFim(){const e=L.es,c=e.o.map(()=>0);for(const x of L.votos.values())c[x.v]++;const m=Math.max(...c);lvEscolhe(pick(c.map((n,i)=>n===m?i:-1).filter(i=>i>=0)))}
function lvPerg(){L.f='perg';L.fch=0;L.tp=0;L.et++;L.votos=new Map();L.t0=Date.now();L.novo=1;L.bip=0;slManda()}
function lvTique(){if(UI.v!=='live'){clearInterval(lvT);return}const s=(Date.now()-L.t0)/1000;
  if(L.f==='intro'){const n=3-Math.floor(s);if(n<1){lvAbre();SOM.gol();render()}else{const e=document.getElementById('lvn');if(e&&e.textContent!==String(n)){e.textContent=n;SOM.tap()}}return}
  if(L.f==='esc'){if(!L.chat)return;const r=Math.max(0,Math.ceil(L.es.t-s)),e=document.getElementById('lvr');if(e)e.textContent=r;if(L.es.q==='c'){const v=document.getElementById('lvv'),n=L.votos.size;if(v)v.textContent=n;L.es.o.forEach((_,i)=>{const b=document.getElementById('es'+i);let k=0;for(const x of L.votos.values())k+=x.v===i;if(b){b.textContent=n?Math.round(k/n*100)+'%':'';b.closest('button').querySelector('.vt').style.setProperty('--p',n?k/n:0)}})}if(s>=L.es.t){lvEscFim();render()}return}
  if(L.f!=='perg'&&L.f!=='espera')return;const ap=document.getElementById('lvap');if(ap&&ap.disabled&&lvPodeAp())ap.disabled=false;
  if(L.f==='perg'&&L.me===null&&!L.tp&&s>=lvMeuT()&&L.chat&&L.tr==='rel'){L.tp=1;render()}
  const r=Math.max(0,Math.ceil((L.chat?S.lv.t:lvMeuT())-s)),e=document.getElementById('lvr'),v=document.getElementById('lvv');
  if(e&&L.f==='perg'){e.textContent=r;e.closest('.rel').classList.toggle('pouco',r<=5);if(r<=5&&r&&r!==L.bip){L.bip=r;tom(880,0,.06,'sine',.07)}}
  if(v)v.textContent=L.votos.size;
  if(L.f==='perg'&&s>=(L.chat?S.lv.t:lvMeuT())){if(lvC()&&S.lv.at){L.f='espera';render()}else{lvRevela();render()}}else if(L.f==='espera'&&s>=S.lv.t+S.lv.at){lvRevela();render()}}
function lvRevela(){const q=L.q[L.i],p=vale(),cont=q.o.map(()=>0),pt=x=>L.todos?p*(500+10*Math.round(50*Math.max(0,1-x.s/(S.lv.t*1000)))):p;for(const x of L.votos.values())cont[x.v]++;const mx=Math.max(...cont),tot=L.votos.size;
  /* empate no chat: se a certa estiver entre as mais votadas, vale */
  const okC=tot>0&&cont[q.c]===mx,okM=L.me===q.c;L.f='res';L.novo=1;if(okM)L.ac++;if(L.todos){if(okM)L.pts[0]+=p}else{const sh=tot?cont[q.c]/tot:0,d=!L.chat?(okM?1:-1):okM&&okC?(L.tr==='dup'?-1:tot<5?0:sh>=.7?-1:1):okM?1:okC?-1:0;L.an=[L.pos,...L.pts,L.dono];L.de=L.pos;L.pos=(lvReta()||L.gv||L.tr==='gol')&&d?2*d:L.pos+d;const gol=Math.abs(L.pos)>1?Math.sign(L.pos):0;if(gol)L.pts[gol>0?0:1]++;if(d)L.dono=d;L.mv={d,gol,sh}}L.h.push([okM,okC]);
  for(const[id,x]of L.votos)if(x.v===q.c){const g=L.gente.get(id)||{id,p:0,s:0};g.n=x.n;g.p+=pt(x);g.s+=x.s;L.gente.set(id,g)}
  const cs=[...L.votos.values()].filter(x=>x.v===q.c).sort((a,b)=>a.s-b.s);
  L.r={cs:cs.length,rap:cs[0],cont,tot,okM,okC,ch:okC?q.c:tot?cont.indexOf(mx):-1};slManda();if(L.mv&&L.mv.gol>0){SOM.gol();SOM.torcida(1)}else SOM[okM?(L.todos?'gol':'ok'):'no']()}
function lvSegue(){if(L.f!=='res')return;if(lvMais()){L.i++;lvAbre();return}clearInterval(lvT);L.f='fim';L.novo=1;slManda();const c=clube(S.lv.tema)||BR;prog(c.n);rkSoma(c,L.ac);if(L.todos||L.pts[0]>=L.pts[1])SOM.festa()}
const lvTop=n=>[...L.gente.values()].sort((a,b)=>b.p-a.p||a.s/a.p-b.s/b.p).slice(0,n);

/* ---------- telas ---------- */
const CME={c1:'#FF6A3D',c2:'#FFFFFF',pad:'l',i:'me'},CCH={c1:'#3E68F0',c2:'#FFFFFF',pad:'l',i:'ch'};
const TWT={off:'',indo:'Conectando ao chat.',on:'',erro:'Não consegui entrar nesse chat. Confira o nome do canal e tente de novo.'};
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button data-a="lvOp" data-v="${k}:${v}" class="${String(S.lv[k])===String(v)?'on':''}" aria-pressed="${String(S.lv[k])===String(v)}">${t}</button>`).join('')}</div>`;
const twTxt=()=>TW.st==='on'?`Conectado ao chat de <b>${esc(TW.canal)}</b>.`:TWT[TW.st];
function lvAviso(){if(UI.v!=='live')return;if(L.f==='conf'){const a=document.activeElement,k=a&&/^lv(cn|nm)$/.test(a.id)?a.id:0,v=k&&a.value;render();const b=k&&document.getElementById(k);if(b){b.value=v;b.focus()}}else{const e=document.getElementById('lvs');if(e)e.textContent=slOn()&&!SL.ok?'Sala reconectando.':TW.st==='indo'?'Chat da Twitch reconectando.':''}}
function vLive(){tema(HOME);return L.f==='conf'?lvConf():L.f==='intro'?lvIntro():L.f==='esc'?lvEscT():L.f==='fim'?lvFim():lvJogo()}
function lvConf(){const on=lvC(),sl=slOn(),td=S.lv.modo==='todos',tw=`<form id="lvf" class="busca"><label for="lvcn">Chat da Twitch (opcional)</label><div><input id="lvcn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="nome do canal" value="${esc(S.lv.canal)}"><button class="bt vazio" type="submit">${on?'Trocar':'Conectar'}</button></div><p class="lvst ${TW.st}" role="status">${twTxt()||'Conecte para o chat votar digitando A, B, C ou D. Sem senha.'}</p></form>`,ac=`<div class="cpo"><b>Atraso da sua live</b>${seg('at',[[0,'Nenhum'],[5,'5 s'],[10,'10 s']])}<small>Para o celular não mostrar a resposta antes da transmissão.</small></div>
  <div class="cpo cam"><b>Lugar da câmera</b><div class="camp"><div class="tela" role="group" aria-label="Lugar da câmera">${[['te','Em cima, à esquerda'],['td','Em cima, à direita'],['be','Embaixo, à esquerda'],['bd','Embaixo, à direita']].map(([v,t])=>`<button data-a="lvOp" data-v="cam:${v}" class="${v} ${S.lv.cam===v?'on':''}" aria-label="${t}" aria-pressed="${S.lv.cam===v}"></button>`).join('')}</div><div>${seg('cam',[['','Sem câmera']])}${S.lv.cam?seg('ct',[['p','P'],['m','M'],['g','G']]):'<small>Toque num canto da tela para reservar o espaço.</small>'}</div></div></div>`;return `<div class="lv lvc">${topo('','home')}<main><section class="lvh"><h1>${td?'Todos contra todos':'Você contra o chat'}</h1><p>${td?'Cada um por si, no próprio celular. Quem responde certo e mais rápido faz mais pontos.':'Você escolhe a rodada e guarda quatro cartas. O chat vota em armadilhas contra você. Quem acerta avança, e dois avanços são gol. O público joga pelo celular, no YouTube, na Twitch ou em qualquer plataforma.'}</p>${sl?`<div class="slq">${slQR()}<div><p>${SL.ok?'Sala aberta':'Abrindo a sala'}</p><strong>${S.lv.cod}</strong><p id="sln">${slN()}</p><button class="bt vazio" data-a="slLink">Copiar link</button><p class="aviso" id="av" role="status"></p></div></div><div class="nms" id="slg">${slNomes()}</div>`:`<div class="vs" aria-hidden="true">${camisa(CME,230)}<b>VS</b>${camisa(CCH,230)}</div>${td?'':`<div class="lvja"><button class="bt" data-a="lvVai">Começar agora</button><p>${on?'O chat da Twitch já está votando.':'Não precisa de sala nem de chat. Para o público votar, crie a sala ou conecte a Twitch.'}</p></div>`}`}</section>
  <section class="lvo"><div class="cpo"><b>Modo</b>${seg('modo',[['chat','Eu contra o chat'],['todos','Todos contra todos']])}</div>
  ${td?`<label class="cpo busca"><b>Seu nome no jogo</b><input id="lvnm" maxlength="16" autocomplete="off" placeholder="Você" value="${esc(S.lv.nome)}"></label>`:''}<div class="cpo"><b>${td?'Sala':'Sala para o público'}</b>${sl?'<div class="dupla"><button class="bt vazio" data-a="slNova">Trocar o código</button><button class="bt vazio" data-a="slFecha">Fechar a sala</button></div>':'<button class="bt cria" data-a="slAbre">Criar sala</button>'}<small>${sl?'O QR Code e o código também aparecem durante a partida.':td?'Os amigos entram pelo QR Code, pelo link ou pelo código.':'O público entra pelo QR Code ou pelo código e vota no celular.'}</small></div>
${td?'':tw}
  <label class="cpo busca"><b>Time das perguntas</b><select id="lvtm">${[['BR','Brasil todo'],['A','Clubes da Série A']].map(([v,t])=>`<option value="${v}" ${S.lv.tema===v?'selected':''}>${t}</option>`).join('')}${'ABCD'.split('').map(d=>`<optgroup label="Série ${d}">${CLUBES.filter(c=>c.d===d).map(c=>`<option value="${esc(c.n)}" ${S.lv.tema===c.n?'selected':''}>${esc(c.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <div class="cpo"><b>Perguntas</b>${seg('n',[[5,'5'],[10,'10'],[15,'15']])}</div>
  <div class="cpo"><b>Tempo para responder</b>${seg('t',[[15,'15 s'],[20,'20 s'],[30,'30 s']])}</div>
  ${td?`<details class="trn" ${UI.trn?'open':''}><summary>Opções para quem transmite</summary><div>${tw}${ac}</div></details>`:ac}
  ${td?'':`<details class="trn rgr"><summary>Regras da partida</summary><div><p>Só um lado acertou? Ele avança. Os dois acertaram? Com cinco votos ou mais, a bola é do chat se 70% dele acertou; senão, é sua.</p><p>Uma rodada você escolhe, na outra o chat vota na armadilha. Nas teclas 1 a 4 você responde sem mostrar o cursor.</p><h3>Suas cartas, uma vez cada</h3><ul>${Object.values(CART).map(([t,d])=>`<li><b>${t}</b> ${d}</li>`).join('')}</ul><h3>Armadilhas do chat</h3><ul>${ARM.map(k=>`<li><b>${ARMT[k][0]}</b> ${ARMT[k][1]}</li>`).join('')}</ul></div></details>`}
  <button class="bt" data-a="${td&&!on&&!sl?'slAbre':'lvVai'}">${td?(on||sl?'Começar o jogo':'Criar a sala'):on||sl?'Começar contra o chat':'Jogar sem público'}</button></section></main></div>`}
/* o lugar da câmera é o mesmo na contagem, na partida e no resultado */
const camC=()=>S.lv.cam?`cc${S.lv.cam[1]} ct${S.lv.ct}`:'',camH=()=>'<div class="cam" aria-hidden="true"></div>';
const lvLado=x=>S.lv.cam||x?`<aside class="${S.lv.cam[0]==='b'?'baixo':''}">${S.lv.cam?camH():''}${x||''}</aside>`:'';
function lvIntro(){return `<div class="lv lvi ${camC()}">${lvLado()}<div class="lado-m">${camisa(CME,300)}<b>${L.chat?'Você':'Prepare-se'}</b></div><strong id="lvn">3</strong>${L.chat?`<div class="lado-c">${camisa(CCH,300)}<b>${L.todos?'Todos':'Chat'}</b></div>`:''}</div>`}
/* rodada: nome e ícone que aparecem em cima da pergunta */
const RDN={perg:['Pergunta','raj'],camisa:['Camisa misteriosa','cam'],mapa:['No mapa','mapa'],antigo:['Quem veio antes','tempo'],ordem:['Linha do tempo','tempo'],dica:['Quem sou eu?','quem'],intruso:['Intruso','con'],mosa:['Mosaico da torcida','mos'],escala:['Escalação','escal'],pal:['Palavra secreta','termo']};
/* os três desenhos servem para a live e para o celular do público; t é o tempo da pergunta e s o que já passou */
const lvMosa=(m,t,s)=>{const c=[];m.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')c.push([x,y,k])}));const n=c.length;return `<svg class="lmo" viewBox="0 0 12 12" aria-hidden="true">${c.map(([x,y,k])=>{const o=hashS(x+'.'+y+m[0])%n;return `<rect x="${x+.05}" y="${y+.05}" width=".9" height=".9" rx=".14" style="fill:${MOC[k]||MOC.w};animation-delay:${(o/n*t*.8-s).toFixed(2)}s"/>`}).join('')}</svg>`};
const lvPalv=(p,t,s)=>{const v=[...p].map((x,i)=>i).filter(i=>p[i]!=='_').sort((a,b)=>hashS(p+a)-hashS(p+b));return `<div class="lpl" style="--n:${p.length}">${[...p].map((x,i)=>`<i>${x==='_'?'':`<b style="animation-delay:${((v.indexOf(i)+.6)*t*.8/v.length-s).toFixed(2)}s">${esc(x)}</b>`}</i>`).join('')}</div>`};
const lvTime=e=>`<div class="les">${e.map(([n,x,y])=>`<span class="${n?'':'x'}" style="left:${x}%;top:${y}%">${n?esc(n):'?'}</span>`).join('')}</div>`;
const lvDes=(q,t,s)=>q.m?lvMosa(q.m,t,s):q.p?lvPalv(q.p,t,s):q.e?lvTime(q.e):'';
/* o jogo contra o chat é uma partida: a bola anda de -2 (gol do chat) a 2 (gol seu). Só um acertou, ele avança. Os dois acertaram e há cinco votos ou mais,
   a bola fica com o chat se 70% dele acertou, senão com você. Na reta final e no gol de ouro, avançar já é gol. Sem público, o rival avança no seu erro */
const LVO=5,lvReta=()=>!L.todos&&L.i>=L.n-(L.n>5?3:2),lvOuro=()=>!L.todos&&L.i>=L.n,lvRiv=()=>L.chat?'Chat':'Rival';
const lvMais=()=>L.i<L.n-1||!L.todos&&L.pts[0]===L.pts[1]&&L.i<Math.min(L.q.length,L.n+LVO)-1;
const lvNum=()=>lvOuro()?'Gol de ouro':`${L.i+1} de ${L.n}`;
const LX=p=>50+p*21.5;
const lvTrilho=()=>`<p class="lvp" role="img" aria-label="Bola ${L.pos>0?'no ataque seu':L.pos<0?`no ataque do ${lvRiv().toLowerCase()}`:'no meio'}"><i style="left:${LX(L.pos)}%"></i></p>`;
const lvCampo=()=>{const m=L.mv,g=m.gol;return campoH({c:CME,adv:CCH,pos:L.pos,de:L.de,dono:L.dono>0,r:{gol:g},ng:`Gol do ${lvRiv().toLowerCase()}!`})};
/* armadilhas do chat (rodadas pares) e as quatro cartas de quem transmite, uma vez cada por partida */
const ARM=['rel','dup','gol'],ARMT={rel:['Relógio corrido','O streamer só tem metade do tempo.'],dup:['Marcação dupla','Se os dois acertarem, o chat avança.'],gol:['Chute de longe','Quem avançar faz gol direto.']};
const CART={tro:['Trocar pergunta','Joga fora esta pergunta e traz outra.'],gol:['Chute de longe','Nesta pergunta, quem avançar faz gol direto. Vale para os dois lados.'],api:['Apitar','Encerra os votos do chat na hora. Libera depois de 5 segundos.'],var:['Chamar o VAR','Anula o avanço ou o gol que você acabou de levar.']};
const RDD={perg:'Quatro respostas, uma certa.',camisa:'De quem é esta camisa?',mapa:'Que clube fica neste ponto?',antigo:'Qual clube nasceu primeiro?',ordem:'O que aconteceu primeiro?',dica:'As pistas aparecem aos poucos.',intruso:'Um deles não combina.',mosa:'O desenho sobe aos poucos.',escala:'Falta um jogador no time.',pal:'As letras aparecem aos poucos.'};
const lvMeuT=()=>S.lv.t*(L.tr==='rel'?.5:1),lvTarde=()=>L.f==='perg'&&L.tr==='rel'&&Date.now()-L.t0>=lvMeuT()*1000,lvPodeAp=()=>Date.now()-L.t0>=(5+S.lv.at)*1000;
/* o que vale nesta pergunta; o texto do celular fala do streamer */
const lvAvs=()=>L.todos?[]:[L.tr==='rel'?`Relógio corrido: ${L.chat?`responda antes do ${Math.floor(S.lv.t/2)}`:'metade do tempo'}`:L.tr==='dup'?'Marcação dupla: dois acertos, chat avança':'',lvOuro()?'Quem marcar ganha':lvReta()?'Reta final: avançou, é gol':L.gv||L.tr==='gol'?'Chute de longe: avançou, é gol':''].filter(Boolean);
const lvCartas=()=>L.todos||L.f!=='perg'?'':`<div class="cts" role="group" aria-label="Suas cartas">${['tro','gol','api'].filter(k=>L.ct[k]&&(k==='api'?L.chat&&!L.fch:L.me===null&&!lvTarde())&&(k!=='gol'||!lvReta()&&!L.gv&&L.tr!=='gol')).map(k=>`<button data-a="lvCt" data-v="${k}" title="${CART[k][1]}" ${k==='api'?`id="lvap" ${lvPodeAp()?'':'disabled'}`:''}>${CART[k][0]}</button>`).join('')}</div>`;
function lvEscT(){const e=L.es,m=e.q==='m',s=(Date.now()-L.t0)/1000,nv=L.novo;L.novo=0;const l=e.o.map(k=>m?[...(RDN[k]||RDN.perg),RDD[k]]:[ARMT[k][0],'',ARMT[k][1]]),sala=lvSala();
  return `<div class="lv lvj ${nv?'nv':''} ${S.lv.cam?camC():L.chat?'ccd ctm':''}">${lvCab(L.chat?Math.max(0,Math.ceil(e.t-s)):'',e.t,s,!L.chat)}
  <section class="palco"><div class="per"><p class="rod"><b>${m?'Sua vez':'Vez do chat'}</b><span>${lvNum()}</span>${lvReta()?'<em>Reta final: avançou, é gol</em>':''}</p><h1>${m?'Escolha a próxima rodada':'Qual armadilha para o streamer?'}</h1><p>${m?'Vá no seu forte. Na próxima, quem decide é o '+lvRiv().toLowerCase()+'.':'Chat, a mais votada vale na próxima pergunta.'}</p></div></section>
  <div class="lops esc n${l.length}">${l.map(([t,ic,d],i)=>`<button data-a="lvE" data-v="${i}" ${m?'':'disabled'}><i class="vt" style="--p:0"></i><b>${m?i+1:'ABC'[i]}</b><span>${t}<small>${d}</small></span>${m?icone(ic):`<em id="es${i}"></em>`}</button>`).join('')}</div>
  <footer><p>${m?'Teclas 1 a 3 também escolhem.':`Votos: <b class="vv"><span id="lvv">${L.votos.size}</span></b> ${lvC()?'Chat, digite A, B ou C.':'Vote pelo celular.'}`} <span id="lvs"></span></p></footer>${S.lv.cam||L.chat?lvLado(L.chat?sala:''):''}</div>`}
function lvFala(){if(L.mv.va)return 'O VAR anulou o lance. A bola volta para onde estava.';const m=L.mv,r=L.r,p=Math.round(m.sh*100),R=L.chat?'o chat':'o rival',A=m.gol>0?'É gol seu!':m.gol<0?`Gol d${R}.`:'';
  if(L.chat&&r.okM&&r.okC&&m.d&&L.tr==='dup')return `Marcação dupla. ${A||'A bola é do chat.'}`;if(L.chat&&r.okM&&r.okC&&m.d)return `Os dois acertaram, ${m.d<0?`e ${p}% do chat foi na certa. ${A||'A bola é deles.'}`:`mas só ${p}% do chat. ${A||'A bola é sua.'}`}`;
  return A||(m.d>0?'Você avança.':m.d<0?`${R[0].toUpperCase()+R.slice(1)} avança.`:'A bola não sai do lugar.')}
function lvVis(q){if(!L.todos&&L.f==='res')return lvCampo();if(q.m||q.p||q.e){const f=L.f==='res';return q.p&&f?'':`<div class="vis vd3">${lvDes(q,S.lv.t,f?999:(Date.now()-L.t0)/1000)}</div>`}
  const s=(Date.now()-L.t0)/1000,r=L.f==='res';if(q.k==='camisa')return `<div class="vis vc"><div class="${r?'':'zoom'}" style="--t:${S.lv.t*.75}s;animation-delay:-${s}s">${camisa(q.cl,420)}</div></div>`;
  if(q.k==='mapa'){const[x,y]=mapXY(q.cl.lat,q.cl.lng);return `<div class="vis vm" aria-hidden="true">${mapa({cor:u=>r&&u===q.cl.uf?'certa':'',mais:`<circle class="onda" cx="${x}" cy="${y}" r="16"/><circle class="pino" cx="${x}" cy="${y}" r="10"/>`}).replace(/ tabindex="0" role="button"/g,'').replace(/data-a="uf"/g,'')}</div>`}
  if(q.d&&!r)return lvPistas(q.d,S.lv.t,s);
  if(r&&q.cl2)return `<div class="vis vc">${camisa(q.cl2,420)}</div>`;return''}
/* uma pista a cada quinto do tempo */
const lvPistas=(d,t,s)=>`<ol class="vd">${d.map((x,i)=>`<li><b>${i+1}</b><span style="animation-delay:${(i*t/5-s).toFixed(2)}s">${esc(x)}</span></li>`).join('')}</ol>`;
const lvSala=()=>slOn()?`<div class="slm">${slQR()}<div><span>${L.todos?'Entre':'Vote'} pelo celular</span><strong>${S.lv.cod}</strong></div></div>`:'';
const lvCab=(n,t,s,r)=>`<header><button class="volta" data-a="lvSai" aria-label="Sair da partida"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>
  ${L.todos?`<div class="pl-m"><span>${lvPos()}</span></div>`:`<div class="pl-m"><span>Você</span><strong>${L.pts[0]}</strong></div>`}
  <div class="rel ${r?'fora':''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="an" cx="50" cy="50" r="44" pathLength="100" style="--t:${t}s;animation-delay:-${s}s"/></svg><b id="lvr">${n}</b></div>
  ${L.todos?`<div class="pl-c"><span>${SL.gente.size+1} jogando</span></div>`:`<div class="pl-c"><strong>${L.pts[1]}</strong><span>${lvRiv()}</span></div>`}${btSom()}${L.todos||L.f==='res'?'':lvTrilho()}</header>`;
function lvJogo(){const q=L.q[L.i],r=L.f==='res'?L.r:null,s=Math.min(S.lv.t,(Date.now()-L.t0)/1000),vis=lvVis(q),nv=L.novo;L.novo=0;const gente=lvTop(5),lado=S.lv.cam||L.chat,sala=lvSala(),tarde=lvTarde();
  const pct=i=>r.tot?Math.round(r.cont[i]/r.tot*100):0;
  const frase=r&&(L.todos?(r.cs?`${r.cs} de ${r.tot} ${r.cs===1?'acertou':'acertaram'}`:'Ninguém acertou'):L.chat?(r.okM?(r.okC?'Os dois acertaram':'Você acertou, o chat errou'):r.okC?'O chat acertou, você errou':'Ninguém acertou'):r.okM?'Certa resposta':L.me===null?'O tempo acabou':'Resposta errada');
  return `<div class="lv lvj ${nv?'nv':''} ${r?'rev':''} ${S.lv.cam?camC():lado?'ccd ctm':''}">${lvCab(r?(lvOuro()?'GO':`${L.i+1}/${L.n}`):L.f==='espera'?'0':Math.max(0,Math.ceil((L.chat?S.lv.t:lvMeuT())-s)),L.chat?S.lv.t:lvMeuT(),s,r)}
  <section class="palco ${r&&!L.todos?'cp':vis?'com':''}">${vis}<div class="per">${r?'':`<p class="rod">${icone((RDN[q.k]||RDN.perg)[1])}<b>${(RDN[q.k]||RDN.perg)[0]}</b><span>${vale()===2?'Última: vale 2 pontos':lvNum()}</span>${lvAvs().map(x=>`<em>${x}</em>`).join('')}</p>`}<h1>${r?frase:esc(q.t)}</h1>${!r&&q.b?`<p>${esc(q.b)}</p>`:''}${r&&L.mv?`<p class="lmv ${L.mv.d>0?'m':L.mv.d<0?'c':''}">${lvFala()}</p>`:''}${r?`<p class="exp">${esc(q.w)}</p>${L.todos&&r.rap?`<p class="rap">Mais rápido: <b>${esc(r.rap.n)}</b>, ${(r.rap.s/1000).toFixed(1).replace('.',',')} s</p>`:''}`:''}</div></section>
  <div class="lops">${q.o.map((o,i)=>{const m=r&&L.me===i,c=r&&L.chat&&!L.todos&&r.ch===i;return `<button data-a="lvR" data-v="${i}" ${r||L.f==='espera'||tarde&&L.me===null?'disabled':''} ${DEV&&i===q.c?'data-ok':''} class="${r?(i===q.c?'certa':m||c?'errada':'apaga'):''}">${r&&L.chat?`<i class="vt" style="--p:${pct(i)/100}"></i>`:''}<b>${'ABCD'[i]}</b><span>${esc(o)}</span>${r?`<em>${m?'<u class="tvo">Você</u>':''}${L.chat?`<u class="${c?'tc':'tn'}">${pct(i)}%</u>`:''}</em>`:''}</button>`}).join('')}</div>
  <footer>${r?`<p>${L.chat?`${r.tot} ${L.todos?(r.tot===1?'resposta':'respostas'):r.tot===1?'voto no chat':'votos no chat'}`:''}</p>${L.ct.var&&L.mv&&L.mv.d<0?`<button class="bt vazio" data-a="lvCt" data-v="var" title="${CART.var[1]}">Chamar o VAR</button>`:''}<button class="bt" data-a="lvSeg">${!lvMais()?'Ver o resultado':L.i===L.n-1&&!L.todos?'Ir para o gol de ouro':'Próxima pergunta'}</button>`:
    `<p>${L.chat?`${L.todos?'Respostas':'Votos'}: <b class="vv"><span id="lvv">${L.votos.size}</span></b> ${L.fch?'Votação encerrada.':lvC()?'Chat, digite A, B, C ou D.':L.todos?'':'Vote pelo celular.'}`:'Responda antes do tempo acabar.'} <span id="lvs"></span></p>${L.todos||L.me!==null||L.f==='espera'?`<p class="trv">${L.f==='espera'?'Esperando os votos do chat':L.me===null?'':'Resposta travada'}</p>${lvCartas()}<button class="bt vazio" data-a="lvRev">Revelar já</button>`:tarde?'<p class="trv">Seu tempo acabou</p>'+lvCartas():lvCartas()}`}</footer>
  ${lado?lvLado(L.chat?sala+`<div class="tops"><h2>${L.todos?'Classificação':'Craques do chat'}</h2>${gente.length?`<ol>${gente.map((g,i)=>`<li class="${g.id==='eu'?'eu':''}"><b>${i+1}</b><span>${esc(g.n)}</span><strong>${mil(g.p)}</strong></li>`).join('')}</ol>`:'<p>Quem acertar aparece aqui.</p>'}</div>`:''):''}</div>`}
const mil=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1.');
function lvPos(){const i=lvTop(1e5).findIndex(g=>g.id==='eu');return i<0?'Sem pontos':`Você: ${i+1}º`}
const podio=(l,m)=>`<ol class="podio">${l.slice(0,3).map((x,i)=>`<li class="p${i+1} ${x.id==='eu'||x.eu?'eu':''}"><span>${esc(x.n)}</span><strong>${mil(x.p)}</strong><b>${i+1}</b></li>`).join('')}</ol>${m&&l.length>3?`<ol class="resto" start="4">${l.slice(3,9).map((x,i)=>`<li class="${x.id==='eu'?'eu':''}"><b>${i+4}</b><span>${esc(x.n)}</span><strong>${mil(x.p)}</strong></li>`).join('')}</ol>`:''}`;
function lvFimT(){const g=lvTop(9);return `<div class="lv lvz nv vch ${camC()}">${lvLado()}<header>${btSom()}</header><main><h1>${g.length?`${esc(g[0].n)} venceu`:'Ninguém pontuou'}</h1>${podio(g,1)}
  <div class="lvb"><button class="bt" data-a="lvVai">Jogar de novo</button><button class="bt vazio" data-a="lvConf">Mudar as opções</button><button class="bt vazio" data-a="lvPar">Compartilhar</button><button class="bt vazio" data-a="lvHome">Sair</button></div><p class="aviso" id="av" role="status"></p></main></div>`}
function lvFim(){if(L.todos)return lvFimT();const[a,b]=L.pts,g=lvTop(3),v=L.chat?(a>b?'Você venceu o chat':b>a?'O chat venceu':'Empate'):a>b?'Você venceu':b>a?'Deu o rival':'Empate',w=a>b?CME:b>a?CCH:null;
  return `<div class="lv lvz nv ${camC()} ${b>a?'vch':''}">${lvLado()}<header>${btSom()}</header><main>${w?camisa(w,300):`<div class="vs">${camisa(CME,190)}${camisa(CCH,190)}</div>`}<h1>${v}</h1>
  <p class="plc"><span>Você</span><strong class="m">${a}</strong><i>×</i><strong class="c">${b}</strong><span>${lvRiv()}</span></p><p class="exp">Você acertou ${L.ac} de ${L.i+1}${L.i>=L.n?', com gol de ouro':''}.</p>
  ${g.length?`<ol class="trio">${g.map((x,i)=>`<li><b>${i+1}º do chat</b><span>${esc(x.n)}</span><strong>${x.p} ${x.p===1?'ponto':'pontos'}</strong></li>`).join('')}</ol>`:''}
  <div class="lvb"><button class="bt" data-a="lvVai">${L.chat?'Revanche':'Jogar de novo'}</button><button class="bt vazio" data-a="lvConf">Mudar as opções</button><button class="bt vazio" data-a="lvPar">Compartilhar</button><button class="bt vazio" data-a="lvHome">Sair</button></div><p class="aviso" id="av" role="status"></p></main></div>`}

/* ---------- ações ---------- */
const lvLivre=()=>{clearInterval(lvT);L={f:'conf'};slManda()};
Object.assign(AC_,{
  /* vem da tela da câmera: abre no modo que dá para jogar sem sala */
  aovivo(){S.lv.modo='chat';if(S.cj.on){S.lv.cam=S.cj.p;S.lv.ct=S.cj.t}AC_.live()},
  live(){UI.v='live';UI.c=null;J=null;lvLivre();SOM.tap();if(S.lv.canal&&TW.st==='off')twEntra(S.lv.canal);if(S.lv.sala&&!slOn())slAbre()},
  amigos(){S.lv.modo='todos';S.lv.at=0;salva();AC_.live()},
  slLink(){const av=x=>{const a=document.getElementById('av');if(a)a.textContent=x};setTimeout(()=>navigator.clipboard?navigator.clipboard.writeText(linkSala()).then(()=>av('Link copiado.'),()=>av(linkSala())):av(linkSala()),0)},
  lvOp(v){const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);S.lv[k]=['n','t','at'].includes(k)?+x:x;salva();SOM.tap()},
  lvVai(){lvComeca()},lvConf:lvLivre,lvSai:lvLivre,lvHome(){AC_.home()},
  lvE(i){if(L.f==='esc'&&L.es.q==='m'){SOM.tap();lvEscolhe(+i)}},
  lvCt(k){if(L.todos||!L.ct||!L.ct[k])return;const p=L.f==='perg',s=p&&L.me===null&&!lvTarde();
    if(k==='tro'){if(!s||L.q.length-1<=Math.max(L.i,L.n+LVO-1))return;L.q[L.i]=L.q.pop();lvPerg()}
    else if(k==='gol'){if(!s||lvReta()||L.gv||L.tr==='gol')return;L.gv=1}
    else if(k==='api'){if(!p||!L.chat||!lvPodeAp())return;L.fch=1}
    else{if(L.f!=='res'||!L.mv||L.mv.d>=0)return;[L.pos,L.pts[0],L.pts[1],L.dono]=L.an;L.de=L.pos;L.mv={d:0,gol:0,sh:L.mv.sh,va:1}}
    L.ct[k]=0;SOM.ok();slManda()},
  lvR(i){if(L.f!=='perg'||L.me!==null||lvTarde())return;L.me=+i;SOM.tap();if(L.todos){L.votos.set('eu',{n:limpaN(S.lv.nome)||'Você',v:L.me,s:Date.now()-L.t0});lvTodosJa()}else if(!L.chat)lvRevela()},
  lvRev(){if(L.f==='espera'||L.f==='perg'&&(L.todos||L.me!==null))lvRevela()},lvSeg:lvSegue,
  lvPar(){UI.f={parte:L.todos?`Fanático · Todos contra todos\n${lvTop(3).map((g,i)=>`${i+1}º ${g.n}: ${mil(g.p)}`).join('\n')}`:`Fanático · Modo Live\nVocê ${L.pts[0]} x ${L.pts[1]} ${lvRiv()}\n${L.h.map(x=>(x[0]?'🟧':'⬛')+(L.chat?(x[1]?'🟦':'⬛'):'')).join(' ')}`};AC_.parte()}
});
const homeAnt=AC_.home;AC_.home=()=>{if(UI.v==='live'){lvLivre();twSai();slFecha()}homeAnt()};
document.addEventListener('submit',e=>{if(e.target.id!=='lvf')return;e.preventDefault();const c=limpaCanal(document.getElementById('lvcn').value);S.lv.canal=c;salva();if(/^[a-z0-9_]{3,25}$/.test(c))twEntra(c);else{twSai();if(c)TW.st='erro'}render()});
document.addEventListener('toggle',e=>{if(e.target.classList.contains('trn'))UI.trn=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.id==='lvnm'){S.lv.nome=limpaN(e.target.value);salva()}});
document.addEventListener('keydown',e=>{if(UI.v!=='live'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(L.f==='esc'){const i='123'.indexOf(e.key);if(i>=0&&L.es.q==='m'){e.preventDefault();act('lvE',i)}return}if(L.f==='perg'){const i='1234'.indexOf(e.key);if(i>=0&&i<L.q[L.i].o.length){e.preventDefault();act('lvR',i);return}}
  if((e.key==='Enter'||e.key===' ')&&!(e.target.closest&&e.target.closest('button'))){const a=L.f==='res'?'lvSeg':L.f==='perg'||L.f==='espera'?'lvRev':0;if(a){e.preventDefault();act(a)}}});
if(DEV)Object.defineProperties(window.__fan,{L:{get:()=>L},TW:{get:()=>TW},SL:{get:()=>SL},P:{get:()=>P}});
document.addEventListener('change',e=>{if(e.target.id==='lvtm')act('lvOp','tema:'+e.target.value)});
