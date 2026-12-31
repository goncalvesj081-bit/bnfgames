'use strict';
/* FANÁTICO · Modo Live: chat da Twitch, opções, resultado e o modo todos contra todos. A partida contra o chat está no contra.js. O público vota numa sala (sala.js) ou no chat da Twitch. Carregado depois do telas.js.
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
function lvMsg(id,nome,txt){TW.msgs++;if(L.duel){duChute('t:'+id,nome.slice(0,25),txt.slice(0,80));return}const m=txt.trim().match(/^!?([a-d1-4])[.!)]*$/i);if(m)lvVoto('t:'+id,nome.slice(0,25),'ABCD1234'.indexOf(m[1].toUpperCase())%4,null)}
/* certo: true voto desta pergunta, false de outra, null não dá para saber (aí o começo é ignorado, por causa do atraso da live) */
function lvVoto(id,n,v,certo){if(L.f!=='perg'&&L.f!=='espera'||!L.chat||certo===false||certo===null&&Date.now()-L.t0<S.lv.at*500)return;
  if(v>=0&&v<L.q[L.i].o.length&&Number.isInteger(v)&&(L.votos.size<20000||L.votos.has(id))){const a=L.votos.get(id);L.votos.set(id,{n,v,s:a&&a.v===v?a.s:Date.now()-L.t0});if(L.todos)lvTodosJa()}}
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
function lvComeca(){if(S.lv.modo!=='todos')return duComeca();L={f:'intro',g:Date.now(),n:S.lv.n,q:lvPerguntas(S.lv.tema,S.lv.n),i:0,pts:[0,0],ac:0,todos:true,chat:lvC()||slOn(),gente:new Map(),t0:Date.now(),h:[]};clearInterval(lvT);lvT=setInterval(lvTique,120);slManda()}
function lvAbre(){L.me=null;lvPerg()}
function lvPerg(){L.f='perg';L.votos=new Map();L.t0=Date.now();L.novo=1;L.bip=0;slManda()}
function lvTique(){if(UI.v!=='live'){clearInterval(lvT);return}const s=(Date.now()-L.t0)/1000;
  if(L.f==='intro'){const n=3-Math.floor(s);if(n<1){lvAbre();SOM.gol();render()}else{const e=document.getElementById('lvn');if(e&&e.textContent!==String(n)){e.textContent=n;SOM.tap()}}return}
  if(L.f!=='perg'&&L.f!=='espera')return;
  const r=Math.max(0,Math.ceil(S.lv.t-s)),e=document.getElementById('lvr'),v=document.getElementById('lvv');
  if(e&&L.f==='perg'){e.textContent=r;e.closest('.rel').classList.toggle('pouco',r<=5);if(r<=5&&r&&r!==L.bip){L.bip=r;tom(880,0,.06,'sine',.07)}}
  if(v)v.textContent=L.votos.size;
  if(L.f==='perg'&&s>=S.lv.t){if(lvC()&&S.lv.at){L.f='espera';render()}else{lvRevela();render()}}else if(L.f==='espera'&&s>=S.lv.t+S.lv.at){lvRevela();render()}}
function lvRevela(){const q=L.q[L.i],p=vale(),cont=q.o.map(()=>0),pt=x=>L.todos?p*(500+10*Math.round(50*Math.max(0,1-x.s/(S.lv.t*1000)))):p;for(const x of L.votos.values())cont[x.v]++;const mx=Math.max(...cont),tot=L.votos.size;
  /* empate no chat: se a certa estiver entre as mais votadas, vale */
  const okC=tot>0&&cont[q.c]===mx,okM=L.me===q.c;L.f='res';L.novo=1;if(okM)L.ac++;if(okM)L.pts[0]+=p;L.h.push([okM,okC]);
  for(const[id,x]of L.votos)if(x.v===q.c){const g=L.gente.get(id)||{id,p:0,s:0};g.n=x.n;g.p+=pt(x);g.s+=x.s;L.gente.set(id,g)}
  const cs=[...L.votos.values()].filter(x=>x.v===q.c).sort((a,b)=>a.s-b.s);
  L.r={cs:cs.length,rap:cs[0],cont,tot,okM,okC,ch:okC?q.c:tot?cont.indexOf(mx):-1};slManda();SOM[okM?'gol':'no']()}
function lvSegue(){if(L.f!=='res')return;if(lvMais()){L.i++;lvAbre();return}clearInterval(lvT);L.f='fim';L.novo=1;slManda();const c=clube(S.lv.tema)||BR;prog(c.n);rkSoma(c,L.ac);if(L.todos||L.pts[0]>=L.pts[1])SOM.festa()}
const lvTop=n=>[...L.gente.values()].sort((a,b)=>b.p-a.p||a.s/a.p-b.s/b.p).slice(0,n);

/* ---------- telas ---------- */
const CME={c1:'#FF6A3D',c2:'#FFFFFF',pad:'l',i:'me'},CCH={c1:'#3E68F0',c2:'#FFFFFF',pad:'l',i:'ch'};
const TWT={off:'',indo:'Conectando ao chat.',on:'',erro:'Não consegui entrar nesse chat. Confira o nome do canal e tente de novo.'};
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button data-a="lvOp" data-v="${k}:${v}" class="${String(S.lv[k])===String(v)?'on':''}" aria-pressed="${String(S.lv[k])===String(v)}">${t}</button>`).join('')}</div>`;
const twTxt=()=>TW.st==='on'?`Conectado ao chat de <b>${esc(TW.canal)}</b>.`:TWT[TW.st];
function lvAviso(){if(UI.v!=='live')return;if(L.f==='conf'){const a=document.activeElement,k=a&&/^lv(cn|nm)$/.test(a.id)?a.id:0,v=k&&a.value;render();const b=k&&document.getElementById(k);if(b){b.value=v;b.focus()}}else{const e=document.getElementById('lvs');if(e)e.textContent=slOn()&&!SL.ok?'Sala reconectando.':TW.st==='indo'?'Chat da Twitch reconectando.':''}}
function vLive(){tema(HOME);return L.f==='conf'?lvConf():L.f==='intro'?lvIntro():L.duel&&L.f!=='fim'?vDu():L.f==='fim'?lvFim():lvJogo()}
function lvConf(){const on=lvC(),sl=slOn(),td=S.lv.modo==='todos',tw=`<form id="lvf" class="busca"><label for="lvcn">Chat da Twitch (opcional)</label><div><input id="lvcn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="canal" value="${esc(S.lv.canal)}"><button class="bt vazio" type="submit">${on?'Trocar':'Conectar'}</button></div><p class="lvst ${TW.st}" role="status">${twTxt()||td?'Conecte para o chat votar digitando A, B, C ou D. Sem senha.':'Conecte para o chat jogar escrevendo as respostas. Sem senha.'}</p></form>`,ac=`${td?`<div class="cpo"><b>Atraso da sua live</b>${seg('at',[[0,'Nenhum'],[5,'5 s'],[10,'10 s']])}<small>Para o celular não mostrar a resposta antes da transmissão.</small></div>`:''}
  <div class="cpo cam"><b>Lugar da câmera</b><div class="camp"><div class="tela" role="group" aria-label="Lugar da câmera">${[['te','Em cima, à esquerda'],['td','Em cima, à direita'],['be','Embaixo, à esquerda'],['bd','Embaixo, à direita']].map(([v,t])=>`<button data-a="lvOp" data-v="cam:${v}" class="${v} ${S.lv.cam===v?'on':''}" aria-label="${t}" aria-pressed="${S.lv.cam===v}"></button>`).join('')}</div><div>${seg('cam',[['','Sem câmera']])}${S.lv.cam?seg('ct',[['p','P'],['m','M'],['g','G']]):'<small>Toque num canto da tela para reservar o espaço.</small>'}</div></div></div>`;return `<div class="lv lvc ${camC()} ${td?'td':''} ${sl?'sl':''}">${lvLado()}${topo('','home')}<main><section class="lvh"><h1>${td?'Todos contra todos':'Você contra o chat'}</h1><p>${td?'Cada um por si, no próprio celular. Quem responde certo e mais rápido faz mais pontos.':'Os jogos do Fanático, disputados ao mesmo tempo. Você digita, o chat digita. Quem resolver primeiro faz gol.'}</p>${sl?`<div class="slq">${slQR()}<div><p>${SL.ok?'Sala aberta':'Abrindo a sala'}</p><strong>${S.lv.cod}</strong><p id="sln">${slN()}</p><button class="bt vazio" data-a="slLink">Copiar link</button><p class="aviso" id="av" role="status"></p></div></div><div class="nms" id="slg">${slNomes()}</div>`:`<div class="vs" aria-hidden="true">${camisa(CME,230)}<b>VS</b>${camisa(CCH,230)}</div>${td?'':`<div class="lvja"><button class="bt" data-a="lvVai">Começar agora</button><p>${on?'O chat da Twitch já está pronto.':'Não precisa de sala nem de chat. Para o público jogar, crie a sala ou conecte a Twitch.'}</p></div>`}`}</section>
  <section class="lvo"><div class="cpo"><b>Modo</b>${seg('modo',[['chat','Eu contra o chat'],['todos','Todos contra todos']])}</div>
  ${td?`<label class="cpo busca"><b>Seu nome no jogo</b><input id="lvnm" maxlength="16" autocomplete="off" placeholder="Você" value="${esc(S.lv.nome)}"></label>`:''}${td&&!sl?'':`<div class="cpo"><b>${td?'Sala':'Sala para o público'}</b>${sl?'<div class="dupla"><button class="bt vazio" data-a="slNova">Trocar código</button><button class="bt vazio" data-a="slFecha">Fechar sala</button></div>':'<button class="bt cria" data-a="slAbre">Criar sala</button>'}<small>${sl?'O QR Code e o código também aparecem durante a partida.':td?'Os amigos entram pelo QR Code, pelo link ou pelo código.':'O público entra pelo QR Code ou pelo código e joga no celular, no YouTube, na Twitch ou em qualquer plataforma.'}</small></div>`}
${td?'':tw}
  <label class="cpo busca"><b>Time</b><select id="lvtm">${[['BR','Brasil todo'],['A','Clubes da Série A']].map(([v,t])=>`<option value="${v}" ${S.lv.tema===v?'selected':''}>${t}</option>`).join('')}${'ABCD'.split('').map(d=>`<optgroup label="Série ${d}">${CLUBES.filter(c=>c.d===d).map(c=>`<option value="${esc(c.n)}" ${S.lv.tema===c.n?'selected':''}>${esc(c.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <div class="cpo"><b>${td?'Perguntas':'Rodadas'}</b>${seg('n',[[5,'5'],[10,'10'],[15,'15']])}</div>
  ${td?`<div class="cpo"><b>Tempo para responder</b>${seg('t',[[15,'15 s'],[20,'20 s'],[30,'30 s']])}</div>`:''}
  ${td?`<details class="trn" ${UI.trn?'open':''}><summary>Opções para quem transmite</summary><div>${tw}${ac}</div></details>`:ac}
  ${td||sl?`<button class="bt" data-a="${td&&!on&&!sl?'slAbre':'lvVai'}">${td?(on||sl?'Começar o jogo':'Criar a sala'):on||sl?'Começar contra o chat':'Jogar sem público'}</button>`:''}</section></main></div>`}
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
const lvRiv=()=>L.chat?'Chat':'Rival';
const lvMais=()=>L.i<L.n-1,lvNum=()=>`${L.i+1} de ${L.n}`;
function lvVis(q){if(q.m||q.p||q.e){const f=L.f==='res';return q.p&&f?'':`<div class="vis vd3">${lvDes(q,S.lv.t,f?999:(Date.now()-L.t0)/1000)}</div>`}
  const s=(Date.now()-L.t0)/1000,r=L.f==='res';if(q.k==='camisa')return `<div class="vis vc"><div class="${r?'':'zoom'}" style="--t:${S.lv.t*.75}s;animation-delay:-${s}s">${camisa(q.cl,420)}</div></div>`;
  if(q.k==='mapa'){const[x,y]=mapXY(q.cl.lat,q.cl.lng);return `<div class="vis vm" aria-hidden="true">${mapa({cor:u=>r&&u===q.cl.uf?'certa':'',mais:`<circle class="onda" cx="${x}" cy="${y}" r="16"/><circle class="pino" cx="${x}" cy="${y}" r="10"/>`}).replace(/ tabindex="0" role="button"/g,'').replace(/data-a="uf"/g,'')}</div>`}
  if(q.d&&!r)return lvPistas(q.d,S.lv.t,s);
  if(r&&q.cl2)return `<div class="vis vc">${camisa(q.cl2,420)}</div>`;return''}
/* uma pista a cada quinto do tempo */
const lvPistas=(d,t,s)=>`<ol class="vd">${d.map((x,i)=>`<li><b>${i+1}</b><span style="animation-delay:${(i*t/5-s).toFixed(2)}s">${esc(x)}</span></li>`).join('')}</ol>`;
const lvSala=()=>slOn()?`<div class="slm">${slQR()}<div><span>${L.todos?'Entre':'Jogue'} pelo celular</span><strong>${S.lv.cod}</strong></div></div>`:'';
const lvCab=(n,t,s,r)=>`<header><button class="volta" data-a="lvSai" aria-label="Sair da partida"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>
  ${L.todos?`<div class="pl-m"><span>${lvPos()}</span></div>`:`<div class="pl-m"><span>Você</span><strong>${L.pts[0]}</strong></div>`}
  <div class="rel ${r?'fora':''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="an" cx="50" cy="50" r="44" pathLength="100" style="--t:${t}s;animation-delay:-${s}s"/></svg><b id="lvr">${n}</b></div>
  ${L.todos?`<div class="pl-c"><span>${SL.gente.size+1} jogando</span></div>`:`<div class="pl-c"><strong>${L.pts[1]}</strong><span>${lvRiv()}</span></div>`}${btSom()}</header>`;
function lvJogo(){const q=L.q[L.i],r=L.f==='res'?L.r:null,s=Math.min(S.lv.t,(Date.now()-L.t0)/1000),vis=lvVis(q),nv=L.novo;L.novo=0;const gente=lvTop(5),lado=S.lv.cam||L.chat,sala=lvSala();
  const pct=i=>r.tot?Math.round(r.cont[i]/r.tot*100):0;
  const frase=r&&(L.todos?(r.cs?`${r.cs} de ${r.tot} ${r.cs===1?'acertou':'acertaram'}`:'Ninguém acertou'):L.chat?(r.okM?(r.okC?'Os dois acertaram':'Você acertou, o chat errou'):r.okC?'O chat acertou, você errou':'Ninguém acertou'):r.okM?'Certa resposta':L.me===null?'O tempo acabou':'Resposta errada');
  return `<div class="lv lvj ${nv?'nv':''} ${r?'rev':''} ${S.lv.cam?camC():lado?'ccd ctm':''}">${lvCab(r?`${L.i+1}/${L.n}`:L.f==='espera'?'0':Math.max(0,Math.ceil(S.lv.t-s)),S.lv.t,s,r)}
  <section class="palco ${r&&!L.todos?'cp':vis?'com':''}">${vis}<div class="per">${r?'':`<p class="rod">${icone((RDN[q.k]||RDN.perg)[1])}<b>${(RDN[q.k]||RDN.perg)[0]}</b><span>${vale()===2?'Última: vale 2 pontos':lvNum()}</span></p>`}<h1>${r?frase:esc(q.t)}</h1>${!r&&q.b?`<p>${esc(q.b)}</p>`:''}${r?`<p class="exp">${esc(q.w)}</p>${L.todos&&r.rap?`<p class="rap">Mais rápido: <b>${esc(r.rap.n)}</b>, ${(r.rap.s/1000).toFixed(1).replace('.',',')} s</p>`:''}`:''}</div></section>
  <div class="lops">${q.o.map((o,i)=>{const m=r&&L.me===i,c=r&&L.chat&&!L.todos&&r.ch===i;return `<button data-a="lvR" data-v="${i}" ${r||L.f==='espera'?'disabled':''} ${DEV&&i===q.c?'data-ok':''} class="${r?(i===q.c?'certa':m||c?'errada':'apaga'):''}">${r&&L.chat?`<i class="vt" style="--p:${pct(i)/100}"></i>`:''}<b>${'ABCD'[i]}</b><span>${esc(o)}</span>${r?`<em>${m?'<u class="tvo">Você</u>':''}${L.chat?`<u class="${c?'tc':'tn'}">${pct(i)}%</u>`:''}</em>`:''}</button>`}).join('')}</div>
  <footer>${r?`<p>${L.chat?`${r.tot} ${L.todos?(r.tot===1?'resposta':'respostas'):r.tot===1?'voto no chat':'votos no chat'}`:''}</p><button class="bt" data-a="lvSeg">${lvMais()?'Próxima pergunta':'Ver o resultado'}</button>`:
    `<p>${L.chat?`${L.todos?'Respostas':'Votos'}: <b class="vv"><span id="lvv">${L.votos.size}</span></b> ${lvC()?'Chat, digite A, B, C ou D.':L.todos?'':'Vote pelo celular.'}`:'Responda antes do tempo acabar.'} <span id="lvs"></span></p>${L.todos||L.me!==null||L.f==='espera'?`<p class="trv">${L.f==='espera'?'Esperando os votos do chat':L.me===null?'':'Resposta travada'}</p><button class="bt vazio" data-a="lvRev">Revelar já</button>`:''}`}</footer>
  ${lado?lvLado(L.chat?sala+`<div class="tops"><h2>${L.todos?'Classificação':'Craques do chat'}</h2>${gente.length?`<ol>${gente.map((g,i)=>`<li class="${g.id==='eu'?'eu':''}"><b>${i+1}</b><span>${esc(g.n)}</span><strong>${mil(g.p)}</strong></li>`).join('')}</ol>`:'<p>Quem acertar aparece aqui.</p>'}</div>`:''):''}</div>`}
const mil=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1.');
function lvPos(){const i=lvTop(1e5).findIndex(g=>g.id==='eu');return i<0?'Sem pontos':`Você: ${i+1}º`}
const podio=(l,m)=>`<ol class="podio">${l.slice(0,3).map((x,i)=>`<li class="p${i+1} ${x.id==='eu'||x.eu?'eu':''}"><span>${esc(x.n)}</span><strong>${mil(x.p)}</strong><b>${i+1}</b></li>`).join('')}</ol>${m&&l.length>3?`<ol class="resto" start="4">${l.slice(3,9).map((x,i)=>`<li class="${x.id==='eu'?'eu':''}"><b>${i+4}</b><span>${esc(x.n)}</span><strong>${mil(x.p)}</strong></li>`).join('')}</ol>`:''}`;
function lvFimT(){const g=lvTop(9);return `<div class="lv lvz nv vch ${camC()}">${lvLado()}<header>${btSom()}</header><main><h1>${g.length?`${esc(g[0].n)} venceu`:'Ninguém pontuou'}</h1>${podio(g,1)}
  <div class="lvb"><button class="bt" data-a="lvVai">Jogar de novo</button><button class="bt vazio" data-a="lvConf">Mudar as opções</button><button class="bt vazio" data-a="lvPar">Compartilhar</button><button class="bt vazio" data-a="lvHome">Sair</button></div><p class="aviso" id="av" role="status"></p></main></div>`}
function lvFim(){if(L.todos)return lvFimT();const[a,b]=L.pts,g=lvTop(3),v=L.chat?(a>b?'Você venceu o chat':b>a?'O chat venceu':'Empate'):a>b?'Você venceu':b>a?'Deu o rival':'Empate',w=a>b?CME:b>a?CCH:null;
  return `<div class="lv lvz nv ${camC()} ${b>a?'vch':''}">${lvLado()}<header>${btSom()}</header><main>${w?camisa(w,300):`<div class="vs">${camisa(CME,190)}${camisa(CCH,190)}</div>`}<h1>${v}</h1>
  <p class="plc"><span>Você</span><strong class="m">${a}</strong><i>×</i><strong class="c">${b}</strong><span>${lvRiv()}</span></p><p class="exp">${L.ac} ${L.ac===1?'resposta certa':'respostas certas'} em ${L.h.length} ${L.h.length===1?'rodada':'rodadas'}</p>
  ${g.length?`<ol class="trio">${g.map((x,i)=>`<li><b>${i+1}º do chat</b><span>${esc(x.n)}</span><strong>${x.p} ${x.p===1?'acerto':'acertos'}</strong></li>`).join('')}</ol>`:''}
  <div class="lvb"><button class="bt" data-a="lvVai">${L.chat?'Revanche':'Jogar de novo'}</button><button class="bt vazio" data-a="lvConf">Mudar as opções</button><button class="bt vazio" data-a="lvPar">Compartilhar</button><button class="bt vazio" data-a="lvHome">Sair</button></div><p class="aviso" id="av" role="status"></p></main></div>`}

/* ---------- ações ---------- */
const lvLivre=()=>{clearInterval(lvT);L={f:'conf'};slManda()};
Object.assign(AC_,{
  /* vem da tela da câmera: abre no modo que dá para jogar sem sala */
  aovivo(){S.lv.modo='chat';AC_.live()},
  /* câmera ligada nos jogos normais continua no mesmo canto em todas as telas daqui */
  live(){if(S.cj.on){S.lv.cam=S.cj.p;S.lv.ct=S.cj.t}UI.v='live';UI.c=null;J=null;lvLivre();SOM.tap();if(S.lv.canal&&TW.st==='off')twEntra(S.lv.canal);if(S.lv.sala&&!slOn())slAbre()},
  amigos(){S.lv.modo='todos';S.lv.at=0;salva();AC_.live()},
  slLink(){const av=x=>{const a=document.getElementById('av');if(a)a.textContent=x};setTimeout(()=>navigator.clipboard?navigator.clipboard.writeText(linkSala()).then(()=>av('Link copiado.'),()=>av(linkSala())):av(linkSala()),0)},
  lvOp(v){const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);S.lv[k]=['n','t','at'].includes(k)?+x:x;salva();SOM.tap()},
  lvVai(){lvComeca()},lvConf:lvLivre,lvSai:lvLivre,lvHome(){AC_.home()},
  lvR(i){if(L.f!=='perg'||L.me!==null)return;L.me=+i;SOM.tap();if(L.todos){L.votos.set('eu',{n:limpaN(S.lv.nome)||'Você',v:L.me,s:Date.now()-L.t0});lvTodosJa()}else if(!L.chat)lvRevela()},
  lvRev(){if(L.f==='espera'||L.f==='perg'&&(L.todos||L.me!==null))lvRevela()},lvSeg:lvSegue,
  lvPar(){UI.f={parte:L.todos?`Fanático · Todos contra todos\n${lvTop(3).map((g,i)=>`${i+1}º ${g.n}: ${mil(g.p)}`).join('\n')}`:`Fanático · Modo Live\nVocê ${L.pts[0]} x ${L.pts[1]} ${lvRiv()}\n${L.h.map(x=>(x[0]?'🟧':'⬛')+(L.chat?(x[1]?'🟦':'⬛'):'')).join(' ')}`};AC_.parte()}
});
const homeAnt=AC_.home;AC_.home=()=>{if(UI.v==='live'){lvLivre();twSai();slFecha()}homeAnt()};
document.addEventListener('submit',e=>{if(e.target.id!=='lvf')return;e.preventDefault();const c=limpaCanal(document.getElementById('lvcn').value);S.lv.canal=c;salva();if(/^[a-z0-9_]{3,25}$/.test(c))twEntra(c);else{twSai();if(c)TW.st='erro'}render()});
document.addEventListener('toggle',e=>{if(e.target.classList.contains('trn'))UI.trn=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.id==='lvnm'){S.lv.nome=limpaN(e.target.value);salva()}});
document.addEventListener('keydown',e=>{if(UI.v!=='live'||L.duel||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(L.f==='perg'){const i='1234'.indexOf(e.key);if(i>=0&&i<L.q[L.i].o.length){e.preventDefault();act('lvR',i);return}}
  if((e.key==='Enter'||e.key===' ')&&!(e.target.closest&&e.target.closest('button'))){const a=L.f==='res'?'lvSeg':L.f==='perg'||L.f==='espera'?'lvRev':0;if(a){e.preventDefault();act(a)}}});
if(DEV)Object.defineProperties(window.__fan,{L:{get:()=>L},TW:{get:()=>TW},SL:{get:()=>SL},P:{get:()=>P}});
document.addEventListener('change',e=>{if(e.target.id==='lvtm')act('lvOp','tema:'+e.target.value)});
