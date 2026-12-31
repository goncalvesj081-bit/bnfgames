'use strict';
/* FANÁTICO · Modo Live: chat da Twitch, opções, e resultado. A partida, nos dois modos, está no contra.js. O público joga pela sala (sala.js) ou no chat da Twitch. Carregado depois do telas.js.
   O chat da Twitch é lido direto do navegador, sem login e sem servidor nosso (conexão anônima, só leitura); nada do chat é guardado.
   L.f: conf (opções), intro (contagem), jogo, gol (resultado da rodada), fim */
const LV0={canal:'',n:10,rit:'n',tema:'BR',cam:'',ct:'m',cod:'',sala:0,nome:'',vid:'',modo:'chat'};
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
function lvMsg(id,nome,txt){TW.msgs++;duChute('t:'+id,nome.slice(0,25),txt.slice(0,80))}

/* ---------- partida ---------- */
const lvComeca=()=>duComeca();
const lvTop=n=>[...L.gente.values()].sort((a,b)=>b.p-a.p||a.s/a.p-b.s/b.p).slice(0,n);

/* ---------- telas ---------- */
const CME={c1:'#FF6A3D',c2:'#FFFFFF',pad:'l',i:'me'},CCH={c1:'#3E68F0',c2:'#FFFFFF',pad:'l',i:'ch'};
const TWT={off:'',indo:'Conectando ao chat.',on:'',erro:'Não consegui entrar nesse chat. Confira o nome do canal e tente de novo.'};
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button data-a="lvOp" data-v="${k}:${v}" class="${String(S.lv[k])===String(v)?'on':''}" aria-pressed="${String(S.lv[k])===String(v)}">${t}</button>`).join('')}</div>`;
const twTxt=()=>TW.st==='on'?`Conectado ao chat de <b>${esc(TW.canal)}</b>.`:TWT[TW.st];
function lvAviso(){if(UI.v!=='live')return;if(L.f==='conf'){const a=document.activeElement,k=a&&/^lv(cn|nm)$/.test(a.id)?a.id:0,v=k&&a.value;render();const b=k&&document.getElementById(k);if(b){b.value=v;b.focus()}}else{const e=document.getElementById('lvs');if(e)e.textContent=slOn()&&!SL.ok?'Sala reconectando.':TW.st==='indo'?'Chat da Twitch reconectando.':''}}
function vLive(){tema(HOME);return L.f==='conf'?lvConf():L.f==='intro'?lvIntro():L.f==='fim'?lvFim():vDu()}
function lvConf(){const on=lvC(),sl=slOn(),td=S.lv.modo==='todos',tw=`<form id="lvf" class="busca"><label for="lvcn">Chat da Twitch (opcional)</label><div><input id="lvcn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="canal" value="${esc(S.lv.canal)}"><button class="bt vazio" type="submit">${on?'Trocar':'Conectar'}</button></div><p class="lvst ${TW.st}" role="status">${twTxt()||'Conecte para o chat jogar escrevendo as respostas. Sem senha.'}</p></form>`,ac=`<div class="cpo cam"><b>Lugar da câmera</b><div class="camp"><div class="tela" role="group" aria-label="Lugar da câmera">${[['te','Em cima, à esquerda'],['td','Em cima, à direita'],['be','Embaixo, à esquerda'],['bd','Embaixo, à direita']].map(([v,t])=>`<button data-a="lvOp" data-v="cam:${v}" class="${v} ${S.lv.cam===v?'on':''}" aria-label="${t}" aria-pressed="${S.lv.cam===v}"></button>`).join('')}</div><div>${seg('cam',[['','Sem câmera']])}${S.lv.cam?seg('ct',[['p','P'],['m','M'],['g','G']]):'<small>Toque num canto da tela para reservar o espaço.</small>'}</div></div></div>`;return `<div class="lv lvc ${camC()} ${td?'td':''} ${sl?'sl':''}">${lvLado()}${topo('','home')}<main><section class="lvh"><h1>${td?'Todos contra todos':'Você contra o chat'}</h1><p>${td?'Os jogos completos do Fanático, cada um no próprio celular. Escreva as respostas: quem acerta mais e mais rápido vence.':'Os jogos do Fanático, disputados ao mesmo tempo. Você digita, o chat digita. Quem resolver primeiro faz gol.'}</p>${sl?`<div class="slq">${slQR()}<div><p>${SL.ok?'Sala aberta':'Abrindo a sala'}</p><strong>${S.lv.cod}</strong><p id="sln">${slN()}</p><button class="bt vazio" data-a="slLink">Copiar link</button><p class="aviso" id="av" role="status"></p></div></div><div class="nms" id="slg">${slNomes()}</div>`:`<div class="vs" aria-hidden="true">${camisa(CME,230)}<b>VS</b>${camisa(CCH,230)}</div>${td?'':`<div class="lvja"><button class="bt" data-a="lvVai">Começar agora</button><p>${on?'O chat da Twitch já está pronto.':'Não precisa de sala nem de chat. Para o público jogar, crie a sala ou conecte a Twitch.'}</p></div>`}`}</section>
  <section class="lvo"><div class="cpo"><b>Modo</b>${seg('modo',[['chat','Eu contra o chat'],['todos','Todos contra todos']])}</div>
  ${td?`<label class="cpo busca"><b>Seu nome no jogo</b><input id="lvnm" maxlength="16" autocomplete="off" placeholder="Você" value="${esc(S.lv.nome)}"></label>`:''}${td&&!sl?'':`<div class="cpo"><b>${td?'Sala':'Sala para o público'}</b>${sl?'<div class="dupla"><button class="bt vazio" data-a="slNova">Trocar código</button><button class="bt vazio" data-a="slFecha">Fechar sala</button></div>':'<button class="bt cria" data-a="slAbre">Criar sala</button>'}<small>${sl?'O QR Code e o código também aparecem durante a partida.':td?'Os amigos entram pelo QR Code, pelo link ou pelo código.':'O público entra pelo QR Code ou pelo código e joga no celular, no YouTube, na Twitch ou em qualquer plataforma.'}</small></div>`}
${td?'':tw}
  <label class="cpo busca"><b>Time</b><select id="lvtm">${[['BR','Brasil todo'],['A','Clubes da Série A']].map(([v,t])=>`<option value="${v}" ${S.lv.tema===v?'selected':''}>${t}</option>`).join('')}${'ABCD'.split('').map(d=>`<optgroup label="Série ${d}">${CLUBES.filter(c=>c.d===d).map(c=>`<option value="${esc(c.n)}" ${S.lv.tema===c.n?'selected':''}>${esc(c.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <div class="cpo"><b>Rodadas</b>${seg('n',[[5,'5'],[10,'10'],[15,'15']])}</div>
  ${td?`<div class="cpo"><b>Ritmo</b>${seg('rit',[['r','Rápido'],['n','Normal'],['c','Calmo']])}</div>`:''}
  ${td?`<details class="trn" ${UI.trn?'open':''}><summary>Opções para quem transmite</summary><div>${tw}${ac}</div></details>`:ac}
  ${td||sl?`<button class="bt" data-a="${td&&!on&&!sl?'slAbre':'lvVai'}">${td?(on||sl?'Começar o jogo':'Criar a sala'):on||sl?'Começar contra o chat':'Jogar sem público'}</button>`:''}</section></main></div>`}
/* o lugar da câmera é o mesmo na contagem, na partida e no resultado */
const camC=()=>S.lv.cam?`cc${S.lv.cam[1]} ct${S.lv.ct}`:'',camH=()=>'<div class="cam" aria-hidden="true"></div>';
const lvLado=x=>S.lv.cam||x?`<aside class="${S.lv.cam[0]==='b'?'baixo':''}">${S.lv.cam?camH():''}${x||''}</aside>`:'';
function lvIntro(){return `<div class="lv lvi ${camC()}">${lvLado()}<div class="lado-m">${camisa(CME,300)}<b>${L.chat?'Você':'Prepare-se'}</b></div><strong id="lvn">3</strong>${L.chat?`<div class="lado-c">${camisa(CCH,300)}<b>${L.todos?'Todos':'Chat'}</b></div>`:''}</div>`}
/* os desenhos servem para a live e para o celular do público; t é o tempo da rodada e s o que já passou */
const lvMosa=(m,t,s)=>{const c=[];m.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')c.push([x,y,k])}));const n=c.length;return `<svg class="lmo" viewBox="0 0 12 12" aria-hidden="true">${c.map(([x,y,k])=>{const o=hashS(x+'.'+y+m[0])%n;return `<rect x="${x+.05}" y="${y+.05}" width=".9" height=".9" rx=".14" style="fill:${MOC[k]||MOC.w};animation-delay:${(o/n*t*.8-s).toFixed(2)}s"/>`}).join('')}</svg>`};
const lvPalv=(p,t,s)=>{const v=[...p].map((x,i)=>i).filter(i=>p[i]!=='_').sort((a,b)=>hashS(p+a)-hashS(p+b));return `<div class="lpl" style="--n:${p.length}">${[...p].map((x,i)=>`<i>${x==='_'?'':`<b style="animation-delay:${((v.indexOf(i)+.6)*t*.8/v.length-s).toFixed(2)}s">${esc(x)}</b>`}</i>`).join('')}</div>`};
const lvRiv=()=>L.chat?'Chat':'Rival';
/* uma pista a cada quinto do tempo */
const lvPistas=(d,t,s)=>`<ol class="vd">${d.map((x,i)=>`<li><b>${i+1}</b><span style="animation-delay:${(i*t/5-s).toFixed(2)}s">${esc(x)}</span></li>`).join('')}</ol>`;
const lvSala=()=>slOn()?`<div class="slm">${slQR()}<div><span>${L.todos?'Entre':'Jogue'} pelo celular</span><strong>${S.lv.cod}</strong></div></div>`:'';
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
  amigos(){S.lv.modo='todos';salva();AC_.live()},
  slLink(){const av=x=>{const a=document.getElementById('av');if(a)a.textContent=x};setTimeout(()=>navigator.clipboard?navigator.clipboard.writeText(linkSala()).then(()=>av('Link copiado.'),()=>av(linkSala())):av(linkSala()),0)},
  lvOp(v){const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);S.lv[k]=k==='n'?+x:x;salva();SOM.tap()},
  lvVai(){lvComeca()},lvConf:lvLivre,lvSai:lvLivre,lvHome(){AC_.home()},
  lvPar(){UI.f={parte:L.todos?`Fanático · Todos contra todos\n${lvTop(3).map((g,i)=>`${i+1}º ${g.n}: ${mil(g.p)}`).join('\n')}`:`Fanático · Modo Live\nVocê ${L.pts[0]} x ${L.pts[1]} ${lvRiv()}\n${L.h.map(x=>(x[0]?'🟧':'⬛')+(L.chat?(x[1]?'🟦':'⬛'):'')).join(' ')}`};AC_.parte()}
});
const homeAnt=AC_.home;AC_.home=()=>{if(UI.v==='live'){lvLivre();twSai();slFecha()}homeAnt()};
document.addEventListener('submit',e=>{if(e.target.id!=='lvf')return;e.preventDefault();const c=limpaCanal(document.getElementById('lvcn').value);S.lv.canal=c;salva();if(/^[a-z0-9_]{3,25}$/.test(c))twEntra(c);else{twSai();if(c)TW.st='erro'}render()});
document.addEventListener('toggle',e=>{if(e.target.classList.contains('trn'))UI.trn=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.id==='lvnm'){S.lv.nome=limpaN(e.target.value);salva()}});
if(DEV)Object.defineProperties(window.__fan,{L:{get:()=>L},TW:{get:()=>TW},SL:{get:()=>SL},P:{get:()=>P}});
document.addEventListener('change',e=>{if(e.target.id==='lvtm')act('lvOp','tema:'+e.target.value)});
