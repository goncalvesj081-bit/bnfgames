'use strict';
/* FANÁTICO · telas, ações e inicialização */
const app=document.getElementById('app');
let UI={v:'home',c:null,uf:null,q:'',f:null,como:null};
const jogosDe=c=>c===BR?['mist','mapa','con','duelo','pen']:COMPLETO[c.n]?['pen','quem','escal','con','termo','tempo','caca','mos']:['pen','termo','tempo','caca','mos'];
const estDe=(n)=>{const p=S.cl[n];if(!p)return 0;return jogosDe(clube(n)).reduce((s,k)=>s+(p.j[k]?p.j[k].e:0),0)};
/* nível Raiz: placar próprio, sem mexer nas notas nem nas figurinhas. Abre sozinho para quem já tem três quartos do álbum */
const rzDe=n=>{const p=S.cl[n];return p&&p.r?jogosDe(clube(n)).reduce((s,k)=>s+(p.r[k]?p.r[k].e:0),0):0};
const nivRz=c=>c!==BR&&(S.niv[c.n]===undefined?estDe(c.n)>=maxDe(c.n)*.75:!!S.niv[c.n]);
const maxDe=n=>jogosDe(clube(n)).length*3;
const golacos=(c,P)=>jogosDe(c).filter(k=>P&&P[k]&&P[k].e===3).length;
const NIV=['Visitante','Simpatizante','Torcedor','Sócio','Fanático','Lenda da arquibancada'];
const nivel=n=>{const x=estDe(n)/maxDe(n);return NIV[x>=1?5:x>=.75?4:x>=.5?3:x>=.25?2:x>0?1:0]};
/* figurinhas são contadas pela soma das notas, nunca guardadas no save */
function figs(c){const X=COMPLETO[c.n];if(X)return X.figs.map((f,i)=>({b:f[0],t:f[1],d:f[2]}));if(c===BR)return[];
  return[{e:1,t:c.n,d:`${c.cid}, ${UFN[c.uf]}. Série ${c.d} em 2027.`},{b:c.ano,t:'Fundação',d:`O ano em que tudo começou para ${oC(c)}.`},c.ap?{b:'“”',t:c.ap,d:'Como a torcida e a imprensa chamam o clube.'}:null,c.mas?{b:c.mas[0],t:c.mas,d:`O mascote ${doC(c)}.`}:null,c.est?{b:'⌂',t:c.est,d:'Onde manda os jogos.'}:null].filter(Boolean)}
const figN=(c,e)=>Math.floor(e*figs(c).length/maxDe(c.n));

/* o próximo da fila que ainda não tem golaço neste nível */
const proxJ=(c,k,rz)=>{const l=jogosDe(c),i=l.indexOf(k),p=prog(c.n),P=rz?p.r||{}:p.j,o=l.slice(i+1).concat(l.slice(0,Math.max(0,i)));return o.find(x=>!P[x]||P[x].e<3)||o[0]};
function termina(e,tit,txt,extra,cal){if(M)return mFecha(e,tit,txt,extra);paraRelogio();const c=J.c,p=prog(c.n),L=cal?{}:J.rz?p.r=p.r||{}:p.j,j=L[J.k]=L[J.k]||{e:0,n:0},a0=estDe(c.n),n0=nivel(c.n),f0=figN(c,a0);j.n++;if(e>j.e)j.e=e;const a1=estDe(c.n),ac=acertosDe(J,e);salva();rkSoma(c,ac);
  UI.v='fim';UI.f={cal,rz:J.rz,rzt:J.rz&&rzDe(c.n)===maxDe(c.n),ac,e,tit,txt,extra:extra||'',k:J.k,c,dia:J.dia,prox:cal||J.dia?null:proxJ(c,J.k,J.rz),parte:cal?cal.parte:J.parte,novas:figs(c).slice(f0,figN(c,a1)),niv:nivel(c.n)!==n0?nivel(c.n):null,completo:a1===maxDe(c.n)&&a0<a1};if(e||cal&&cal.rec)SOM.festa();else SOM.no()}

/* ---------- telas ---------- */
const btSom=()=>`<button data-a="som" class="som" aria-label="Som" aria-pressed="${!!S.som}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9.5h3.5L12 5.5v13l-4.500-4H4z" fill="currentColor" stroke-linejoin="round"/>${S.som?'<path d="M15.500 9.200c1.500 1.600 1.500 4 0 5.600M18.300 6.500c3 3.100 3 7.900 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg></button>`;
const topo=(t,v,vv)=>`<header class="topo"><button data-a="${v}" ${vv?`data-v="${esc(vv)}"`:''} class="volta" aria-label="Voltar"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><b>${t}</b>${btSom()}</header>`;
const chip=c=>{const e=estDe(c.n),m=maxDe(c.n);return `<button class="cl" data-a="clube" data-v="${esc(c.n)}">${camisa(c,76)}<b>${esc(c.n)}</b>${e?`<i class="barra" role="img" aria-label="${Math.round(e/m*100)}% completo"><u style="width:${e/m*100}%"></u></i>`:`<small>${COMPLETO[c.n]?'Álbum completo':esc(c.cid)}</small>`}</button>`};
function listaHome(){const f=letras(UI.q);let l=CLUBES,t='';if(f){l=CLUBES.filter(c=>letras(c.n).includes(f)||letras(c.cid).includes(f)||letras(c.ap).includes(f));t=`${l.length} ${l.length===1?'clube':'clubes'}`}else if(UI.uf){l=CLUBES.filter(c=>c.uf===UI.uf);t=UFN[UI.uf]}else{l=CLUBES.filter(c=>c.d==='A');t='Série A de 2027'}
  return `<h2 class="lt">${t}</h2><div class="cls">${l.map(chip).join('')||'<p class="nota">Nenhum clube com esse nome. O álbum tem os 160 das quatro séries de 2027.</p>'}</div>`}
const corCapa=c=>{let h=c.c1;while(lum(h)>.13)h=mist2(h,'#000000',.08);return lum(h)<.02?'#34363D':h};
function vHome(){const hoje=S.dia.d===hojeISO()&&S.dia.ok!==null,G=clube('Atlético-MG'),u=S.ult&&S.ult!=='Brasil'&&clube(S.ult);
  const pu=x=>{const l=CLUBES.filter(c=>c.uf===x);return l.reduce((s,c)=>s+estDe(c.n)/maxDe(c.n),0)/l.length};
  const h=u||G,e=estDe(h.n);tema(HOME);
  return `<div class="capa" style="--hd:${corCapa(h)}"><header class="barra-t"><h1>Fanático</h1><a href="./index.html" class="casa">BNF Games</a>${btSom()}</header>
  <button class="destaque" data-a="clube" data-v="${esc(h.n)}"><span class="foto">${camisa(h,400)}</span><span class="tx"><strong>${u?esc(h.n):'Você conhece o Galo?'}</strong><span>${u?`${figN(h,e)} de ${figs(h).length} figurinhas no álbum`:'Oito jogos sobre a história do Atlético-MG e 24 figurinhas para ganhar.'}</span><em>${u?'Continuar':'Jogar agora'}</em></span></button></div>
  <main class="home"><div class="par"><button class="cartaz live" data-a="live"><i class="duo" aria-hidden="true">${camisa({c1:'#FF6A3D',c2:'#FFFFFF',pad:'l'},128)}${camisa({c1:'#3E68F0',c2:'#FFFFFF',pad:'l'},128)}</i><b>Modo Live</b><span>Para streamers: você contra o chat, no YouTube, na Twitch ou onde for.</span></button>
  <button class="cartaz ami" data-a="amigos">${icone('quem')}<b>Jogar com amigos</b><span>Abra uma sala e cada um responde no próprio celular. Pódio no fim.</span></button>
  <form class="hsf" id="hsf"><label for="hsc">Tem o código de uma sala?</label><div><input id="hsc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código"><button class="bt vazio" type="submit">Entrar</button></div><p id="hsm" class="nota" role="status"></p></form>
  <button class="cartaz dia" data-a="jogar" data-v="mist:dia">${icone('mist')}<b>Clube misterioso</b><span>${hoje?`${S.dia.ok?'Você acertou o de hoje.':'Hoje não deu.'} Amanhã tem outro.${S.seq.n>1?` Sequência: ${S.seq.n} dias.`:''}`:'O desafio de hoje: oito palpites para achar o clube.'}</span></button>
  <button class="cartaz br" data-a="clube" data-v="Brasil">${icone('mapa')}<b>Modo Brasil</b><span>Os 160 clubes em cinco jogos.</span></button>
  <button class="cartaz rk" data-a="rank">${icone('taca')}<b>Ranking</b><span>Quem acerta mais no país.</span></button></div>
  <section class="esc"><h2 class="lt">Escolha o seu clube</h2><p class="nota">Toque no estado. Ele fica verde conforme você completa os álbuns.</p>${mapa({cor:x=>UI.uf===x?'sel':'',fill:x=>Math.round(pu(x)*100)+'%'})}
  <label class="busca">Ou procure<input id="bq" data-q="home" type="search" autocomplete="off" placeholder="Clube, cidade ou apelido" value="${esc(UI.q)}"></label><div id="bl">${listaHome()}</div></section></main>
  <footer class="pe"><p>Escudos genéricos, só com as cores. Dados dos clubes conferidos na Wikipédia em dezembro de 2026; mapa e coordenadas do IBGE. Projeto de fã, sem vínculo com os clubes.</p><p>Versão ${VERSION}</p></footer>`}
function vClube(){const c=UI.c;tema(c);const X=COMPLETO[c.n],e=estDe(c.n),m=maxDe(c.n),p=S.cl[c.n]||{j:{}},F=figs(c),nf=figN(c,e),br=c===BR;
  const js=jogosDe(c),rz=nivRz(c),P=rz?p.r||{}:p.j,px=js.find(k=>!P[k]||!P[k].e),cal=p.cal;
  return `<div class="hero">${topo('','home')}${c.n==='Atlético-MG'?`<button class="foto" data-a="canta" aria-label="Ouvir o galo cantar">${camisa(c,400)}</button>`:`<div class="foto">${camisa(c,400)}</div>`}<div class="tx"><h1>${esc(c.n)}</h1><p>${br?'Os 160 clubes numa competição só.':X?esc(X.lema):`${c.ap?esc(c.ap)+' · ':''}${esc(c.cid)}, ${c.uf}`}</p></div></div>
  <main class="mclube"><dl class="dados"><div><dt>Nível</dt><dd>${nivel(c.n)}</dd></div><div><dt>Golaços</dt><dd>${golacos(c,p.j)}<small>/${js.length}</small></dd></div>${br?`<div><dt>Clubes</dt><dd>160</dd></div>`:`<div><dt>Figurinhas</dt><dd>${nf}<small>/${F.length}</small></dd></div>`}<i class="barra"><u style="width:${e/m*100}%"></u></i></dl>
  <button class="cartaz mar" data-a="jogar" data-v="mar"><b>Maratona</b><span>${p.mrun?`Continue da etapa ${p.mrun.et+1}, com ${p.mrun.vid} ${p.mrun.vid===1?'vida':'vidas'} e ${p.mrun.pts} pontos.`:JOGOS.mar.d+' Três vidas.'}</span><i class="mic" aria-hidden="true">${mJogos(c).map(icone).join('')}</i>${p.mar?`<strong><small>Recorde</small>${p.mar.p}</strong>`:`<em>${p.mrun?'Continuar':'Jogar'}</em>`}</button>
  <button class="cartaz cal" data-a="jogar" data-v="cald"><b>Caldeirão</b><span>${JOGOS.cald.d}</span>${cal?`<strong><small>Recorde</small>${cal.p}</strong>`:''}</button>
  ${br?'':`<div class="nivs" role="group" aria-label="Nível dos jogos"><button data-a="nivel" data-v="0" aria-pressed="${!rz}">Normal <small>${golacos(c,p.j)}/${js.length}</small></button><button class="rz" data-a="nivel" data-v="1" aria-pressed="${rz}">Raiz <small>${golacos(c,p.r)}/${js.length}</small></button></div>${rz?'<p class="nota">Regras duras e sem ajuda. Os golaços do Raiz contam à parte.</p>':''}`}
  <div class="jogos">${js.map(k=>{const g=JOGOS[k],r=P[k];return `<button class="ficha ${k===px?'prox':''}" data-a="jogar" data-v="${k}">${icone(k)}<span class="nm"><b>${g.n}</b><small>${g.d}</small></span>${k===px&&!r?'<em>Jogar</em>':r?selo(r.e,rz):''}</button>`}).join('')}</div>
  <button class="cartaz rk" data-a="rank" data-v="${esc(c.n)}">${icone('taca')}<b>Ranking</b><span>${br?'Quem mais acerta no Modo Brasil.':'Quem mais acerta sobre '+oC(c)+'.'}</span></button>
  ${br?'':`<h2 class="lt">Figurinhas</h2><div class="album">${F.map((f,i)=>i<nf?fig(c,f,i):`<div class="fig vaga"><b>${i+1}</b></div>`).join('')}</div>${nf<F.length?`<p class="nota">${X?'Golaço vale três figurinhas, gol vale duas e gol chorado, uma.':'Cada golaço vale uma figurinha.'}</p>`:''}${X?'':`<p class="nota">Este clube tem os jogos montados com os dados dele. O álbum completo, com ídolos e escalações, por enquanto é o do Atlético-MG.</p>`}`}</main>`}
const fig=(c,f,i,cls)=>`<div class="fig ${cls||''}"><div class="ff" style="background:${pano(c)}">${f.e?camisa(c,100):`<strong class="${String(f.b).length>3?'p':''}">${esc(f.b)}</strong>`}</div><b>${esc(f.t)}</b><span>${esc(f.d)}</span></div>`;
function vJogo(){const g=JOGOS[J.k];tema(J.c);return `${topo(g.n+(J.rz?' · Raiz':''),'sai')}<main class="jogo j-${J.k}">${M?mTopo():''}${UI.como?`<div class="cartao como"><h2>${J.rz?'No nível Raiz':'Como joga'}</h2><p>${J.rz&&g.raiz||g.como}</p><button class="bt" data-a="vai" data-foco>Começar</button></div>`:g.tela()}</main>`}
function vFim(){const f=UI.f,c=f.c;tema(c);return `${topo(JOGOS[f.k].n+(f.rz?' · Raiz':''),'clube',c.n)}<main class="fim">${f.e?`<div class="papel" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i*173)%1400}ms;background:${[c.c1,c.c2,'#fff'][i%3]}"></i>`).join('')}</div>`:''}
  <div class="cartao">${f.cal?`<strong class="cpts">${f.cal.pts}</strong>`:`${golS(f.e)}<strong class="gnota">${NOTA[f.e]}</strong>`}<h1 class="${f.cal?'':'gt'}">${esc(f.tit)}</h1><p>${esc(f.txt)}</p>${f.ac?`<p><b>+${f.ac} ${f.ac===1?'acerto':'acertos'}</b> ${S.rk.tk?'no ranking':'guardados para o ranking'}</p>`:''}${f.cal&&f.cal.ant?`<p class="subiu">${f.cal.rec?`O anterior era ${f.cal.ant}.`:`Seu recorde: <b>${f.cal.ant}</b>`}</p>`:''}${f.rzt?`<p class="subiu"><b>Raiz ${doC(c)} completo!</b></p>`:''}${f.niv?`<p class="subiu">Novo nível: <b>${f.niv}</b></p>`:''}${f.completo?`<p class="subiu"><b>Álbum ${doC(c)} completo!</b></p>`:''}${f.extra}</div>
  ${f.novas.length?`<h2 class="lt">${f.novas.length>1?'Figurinhas novas':'Figurinha nova'}</h2><div class="album">${f.novas.map((x,i)=>fig(c,x,i,'nova')).join('')}</div>`:''}
  <div class="acoes">${f.prox?`<button class="bt g" data-a="jogar" data-v="${f.prox}" data-foco>Próximo: ${JOGOS[f.prox].n}</button>`:''}${f.dia?'':`<button class="bt g ${f.prox?'vazio':''}" data-a="jogar" data-v="${f.k}" ${f.prox?'':'data-foco'}>Jogar de novo</button>`}<button class="bt vazio" data-a="rank">Ranking</button><button class="bt vazio" data-a="parte">Compartilhar</button><button class="bt vazio g" data-a="${f.dia?'home':'clube'}" data-v="${esc(c.n)}">${f.dia?'Voltar ao início':c===BR?'Voltar ao Modo Brasil':'Voltar ao álbum'}</button></div><p class="aviso centro" id="av" role="status"></p></main>`}
let vAnt='';
function render(){const k=UI.v+(UI.c?UI.c.n:'')+(J&&UI.v==='jogo'?J.k:''),y=scrollY,fo=document.activeElement,fa=fo&&fo.dataset&&fo.dataset.a?[fo.dataset.a,fo.dataset.v]:null;
  app.innerHTML={home:vHome,clube:vClube,jogo:vJogo,fim:vFim,rank:vRank,live:()=>vLive(),plat:()=>vPlat(),passa:()=>vPassa()}[UI.v]();if(k!==vAnt){scrollTo(0,0);app.classList.remove('entra');void app.offsetWidth;app.classList.add('entra')}else scrollTo(0,y);
  const alvo=app.querySelector('[data-foco]')||(k===vAnt&&fa&&[...app.querySelectorAll(`[data-a="${fa[0]}"]`)].find(b=>(b.dataset.v||'')===(fa[1]||'')));if(alvo&&(fa||UI.v!=='home'))alvo.focus({preventScroll:true});vAnt=k;
  if(UI.v==='rank')rkCarrega();
  if(UI.v==='jogo'&&!UI.como&&JOGOS[J.k].depois)JOGOS[J.k].depois();if(M)mLiga()}

/* ---------- ações ---------- */
const AC_={
  home(){M=null;UI.v='home';UI.c=null;J=null},som(){S.som=S.som?0:1;salva();SOM.tap()},canta(){SOM.galo()},
  clube(n){M=null;UI.v='clube';UI.c=clube(n);J=null;S.ult=n;salva();SOM.tap()},
  uf(u){UI.uf=UI.uf===u?null:u;UI.q='';SOM.tap();UI.rola=1},
  jogar(v){const[k,op]=v.split(':'),c=k==='mist'||k==='mapa'||k==='duelo'?BR:UI.c||(UI.f&&UI.f.c)||BR;if(op==='dia'&&S.dia.d===hojeISO()&&S.dia.ok!==null){UI.v='clube';UI.c=BR;return}if(k==='mar'){mAbre(c);SOM.tap();return}M=null;
    UI.c=c;const p=prog(c.n),rz=k!=='cald'&&nivRz(c),L=rz?p.r||{}:p.j,ja=k==='cald'?p.cal:L[k]&&L[k].n;RZ=rz;J=Object.assign(JOGOS[k].ini(c,op),{k,c,rz});RZ=false;if(k==='mist'&&!J.dia)J.dia=false;UI.v='jogo';UI.como=!ja&&!DEV;SOM.tap()},
  nivel(v){S.niv[UI.c.n]=+v;salva();SOM.tap()},
  rank(n){rkU.cl=n||null;rkU.msg='';if(!n&&UI.v==='home')UI.c=null;UI.v='rank';J=null;SOM.tap()},rkSem(v){rkU.sem=+v;SOM.tap()},
  async rkSai(){if(rkInd){rkU.msg='Enviando seus acertos. Tente de novo em instantes.';return}rkInd=true;try{await rpc('bnf_fan_sai',{p_token:S.rk.tk});S.rk=novoSave().rk;salva();rkU.msg='Você saiu do ranking e seus acertos foram apagados.'}catch(e){rkU.msg=RKM.rede}rkInd=false;if(UI.v==='rank')render()},
  mVai(){if(M&&UI.v==='passa'){SOM.tap();mJoga()}},mZera(){if(M)mAbre(M.c,1)},
  vai(){UI.como=null;J.ateI=undefined;if(J.t0)J.t0=Date.now()},sai(){paraRelogio();clearTimeout(mRel);if(M){AC_.clube(M.c.n);return}const n=J.c.n,dia=J.dia;if(dia)AC_.home();else AC_.clube(n)},
  parte(){const f=UI.f,t=(f.parte||`Fanático · ${f.c.n} · ${JOGOS[f.k].n}${f.rz?' · Raiz':''}\n${NOTA[f.e]}\n${f.txt}`)+'\n'+location.href.split('#')[0],av=x=>{const a=document.getElementById('av');if(a)a.textContent=x};
    if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>av('Copiado.'),()=>av('Não foi possível copiar.'));else av('Este navegador não deixa copiar.')}
};
function act(a,v){const g=UI.v==='jogo'&&!UI.como&&J&&JOGOS[J.k].a[a];if(g)g(v);else if(AC_[a]){if(UI.v==='jogo'&&!['sai','vai','som'].includes(a))return;AC_[a](v);if(a==='parte')return}else return;render();
  if(UI.rola){UI.rola=0;const l=document.getElementById('bl');if(UI.uf&&l)l.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b.dataset.v)});
document.addEventListener('input',e=>{const q=e.target.dataset&&e.target.dataset.q;if(!q)return;const l=document.getElementById('bl');if(q==='home'){UI.q=e.target.value;l.innerHTML=listaHome()}else{J.f=e.target.value;l.innerHTML=JOGOS.mist.sug()}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches('g[data-a]')){e.preventDefault();act(t.dataset.a,t.dataset.v);return}
  if(UI.v==='jogo'&&!UI.como&&J.k==='termo'){if(e.key==='Enter'){e.preventDefault();act('ok')}else if(e.key==='Backspace'){e.preventDefault();act('del')}else{const l=e.key.length===1&&letras(e.key);if(l)act('tec',l)}}});
render();rkEnvia();
if(DEV)window.__fan={get M(){return M},cPerg,CQ,get J(){return J},get UI(){return UI},get S(){return S},act,render};
