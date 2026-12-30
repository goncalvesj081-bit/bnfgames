'use strict';
/* FANÁTICO · telas, ações e inicialização */
const app=document.getElementById('app');
let UI={v:'home',c:null,uf:null,q:'',f:null,como:null};
const jogosDe=c=>c===BR?['mist','mapa','con','duelo','pen']:COMPLETO[c.n]?['pen','quem','escal','con','termo','tempo','caca','mos']:['pen','termo','tempo','caca','mos'];
const estDe=(n)=>{const p=S.cl[n];if(!p)return 0;return jogosDe(clube(n)).reduce((s,k)=>s+(p.j[k]?p.j[k].e:0),0)};
const maxDe=n=>jogosDe(clube(n)).length*3;
const NIV=['Visitante','Simpatizante','Torcedor','Sócio','Fanático','Lenda da arquibancada'];
const nivel=n=>{const x=estDe(n)/maxDe(n);return NIV[x>=1?5:x>=.75?4:x>=.5?3:x>=.25?2:x>0?1:0]};
/* figurinhas são contadas pelas estrelas, nunca guardadas no save */
function figs(c){const X=COMPLETO[c.n];if(X)return X.figs.map((f,i)=>({b:f[0],t:f[1],d:f[2]}));if(c===BR)return[];
  return[{e:1,t:c.n,d:`${c.cid}, ${UFN[c.uf]}. Série ${c.d} em 2027.`},{b:c.ano,t:'Fundação',d:`O ano em que tudo começou para ${oC(c)}.`},c.ap?{b:'“”',t:c.ap,d:'Como a torcida e a imprensa chamam o clube.'}:null,c.mas?{b:'★',t:c.mas,d:`O mascote ${doC(c)}.`}:null,c.est?{b:'⌂',t:c.est,d:'Onde manda os jogos.'}:null].filter(Boolean)}
const figN=(c,e)=>Math.floor(e*figs(c).length/maxDe(c.n));

function termina(e,tit,txt,extra){paraRelogio();const c=J.c,p=prog(c.n),j=p.j[J.k]=p.j[J.k]||{e:0,n:0},a0=estDe(c.n),n0=nivel(c.n),f0=figN(c,a0);j.n++;if(e>j.e)j.e=e;const a1=estDe(c.n),ac=acertosDe(J,e);salva();rkSoma(c,ac);
  UI.v='fim';UI.f={ac,e,tit,txt,extra:extra||'',k:J.k,c,dia:J.dia,parte:J.parte,novas:figs(c).slice(f0,figN(c,a1)),niv:nivel(c.n)!==n0?nivel(c.n):null,completo:a1===maxDe(c.n)&&a0<a1};if(e)SOM.festa();else SOM.no()}

/* ---------- telas ---------- */
const topo=(t,v,vv)=>`<header class="topo"><button data-a="${v}" ${vv?`data-v="${esc(vv)}"`:''} class="volta" aria-label="Voltar"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><b>${t}</b><button data-a="som" class="som" aria-pressed="${!!S.som}">${S.som?'Som ligado':'Som desligado'}</button></header>`;
const chip=c=>{const e=estDe(c.n),m=maxDe(c.n);return `<button class="cl" data-a="clube" data-v="${esc(c.n)}">${escudo(c,40)}<span><b>${esc(c.n)}</b><small>${esc(c.cid)}, ${c.uf} · Série ${c.d}</small></span><i class="barra" aria-label="${e} de ${m} estrelas"><u style="width:${e/m*100}%"></u></i></button>`};
function listaHome(){const f=letras(UI.q);let l=CLUBES,t='';if(f){l=CLUBES.filter(c=>letras(c.n).includes(f)||letras(c.cid).includes(f)||letras(c.ap).includes(f));t=`${l.length} ${l.length===1?'clube':'clubes'}`}else if(UI.uf){l=CLUBES.filter(c=>c.uf===UI.uf);t=UFN[UI.uf]}else{l=CLUBES.filter(c=>c.d==='A');t='Série A de 2027'}
  return `<h2 class="lt">${t}</h2><div class="cls">${l.map(chip).join('')||'<p class="nota">Nenhum clube com esse nome. O álbum tem os 160 das quatro séries de 2027.</p>'}</div>`}
function vHome(){tema(BR);const jog=CLUBES.filter(c=>estDe(c.n)>0).length,tot=CLUBES.reduce((s,c)=>s+estDe(c.n),0),hoje=S.dia.d===hojeISO()&&S.dia.ok!==null,G=clube('Atlético-MG'),u=S.ult&&S.ult!=='Brasil'&&clube(S.ult);
  const pu=x=>{const l=CLUBES.filter(c=>c.uf===x);return l.reduce((s,c)=>s+estDe(c.n)/maxDe(c.n),0)/l.length};
  return `<header class="capa"><a href="./index.html" class="casa">BNF GAMES</a><button data-a="som" class="som" aria-pressed="${!!S.som}">${S.som?'Som ligado':'Som desligado'}</button><h1>FANÁTICO</h1><p>O álbum de puzzles do futebol brasileiro. Escolha o seu clube, prove que conhece e cole as figurinhas.</p><div class="nums"><span><b>${jog}</b> de 160 clubes abertos</span><span><b>${tot}</b> ${tot===1?'estrela':'estrelas'}</span></div></header>
  <main class="home"><button class="destaque" data-a="clube" data-v="Atlético-MG" style="background:${pano(G)}">${mosaico(GALAO,{'#':'#111',r:'#E30613',y:'#FFB800',w:'#fff'},'entra')}<span class="placa"><small>Álbum completo</small><b>Atlético-MG</b><em>8 jogos, 24 figurinhas</em></span></button>
  <div class="par"><button class="cartaz dia" data-a="jogar" data-v="mist:dia"><small>${hoje?(S.dia.ok?'Você acertou hoje':'Não foi hoje'):'Todo dia tem um'}</small><b>Clube misterioso</b><span>${hoje?`Volte amanhã.${S.seq.n>1?` Sequência: ${S.seq.n} dias.`:''}`:'Oito palpites para achar o clube do dia.'}</span></button><button class="cartaz br" data-a="clube" data-v="Brasil"><small>160 clubes juntos</small><b>Modo Brasil</b><span>Mapa, conexões, duelo e pênaltis.</span>${estrelas(Math.round(estDe('Brasil')/5))}</button></div>
  <button class="continua" data-a="rank"><strong class="rki" aria-hidden="true">1º</strong><span>Ranking: quem acerta mais</span></button>
  ${u?`<button class="continua" data-a="clube" data-v="${esc(u.n)}">${escudo(u,34)}<span>Continuar no álbum ${doC(u)}</span></button>`:''}
  <section class="esc"><h2 class="lt">Escolha pelo mapa</h2><p class="nota">O estado vai sendo pintado conforme você completa os clubes dele.</p>${mapa({cor:x=>UI.uf===x?'sel':'',fill:x=>Math.round(pu(x)*100)+'%'})}
  <label class="busca">Ou procure<input id="bq" data-q="home" type="search" autocomplete="off" placeholder="Clube, cidade ou apelido" value="${esc(UI.q)}"></label><div id="bl">${listaHome()}</div></section></main>
  <footer class="pe"><p>Escudos genéricos, só com as cores. Dados dos clubes conferidos na Wikipédia em dezembro de 2026; mapa e coordenadas do IBGE. Projeto de fã, sem vínculo com os clubes.</p><p>Versão ${VERSION}</p></footer>`}
function vClube(){const c=UI.c;tema(c);const X=COMPLETO[c.n],e=estDe(c.n),m=maxDe(c.n),p=S.cl[c.n]||{j:{}},F=figs(c),nf=figN(c,e),br=c===BR;
  return `${topo('Fanático','home')}<section class="hero" style="background:${pano(c)}">${c.n==='Atlético-MG'?`<button class="canta" data-a="canta" aria-label="Ouvir o galo cantar">${mosaico(GALAO,{'#':'#111',r:'#E30613',y:'#FFB800',w:'#fff'},'entra')}</button>`:`<div class="hesc">${escudo(c,132)}</div>`}<div class="torc" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="--d:${(i*137)%900}ms;background:${i%3?c.c1:c.c2}"></i>`).join('')}</div></section>
  <div class="faixa"><h1>${esc(c.n)}</h1><p>${br?'Os 160 clubes numa competição só.':X?esc(X.lema):`${c.ap?esc(c.ap)+' · ':''}${esc(c.cid)}, ${c.uf} · desde ${c.ano}`}</p></div>
  <main><div class="niv"><b>${nivel(c.n)}</b><i class="barra"><u style="width:${e/m*100}%"></u></i><span>${e}/${m}</span></div>
  <div class="jogos">${jogosDe(c).map((k,i)=>{const g=JOGOS[k],r=p.j[k];return `<button class="ficha" data-a="jogar" data-v="${k}"><em>${i+1}</em><b>${g.n}</b><span>${g.d}</span>${estrelas(r?r.e:0)}</button>`}).join('')}</div>
  <button class="continua" data-a="rank" data-v="${esc(c.n)}"><strong class="rki" aria-hidden="true">1º</strong><span>${br?'Ranking do Modo Brasil':'Ranking '+doC(c)}</span></button>
  ${br?'':`<h2 class="lt">Figurinhas <small>${nf} de ${F.length}</small></h2><div class="album">${F.map((f,i)=>i<nf?fig(c,f,i):`<div class="fig vaga"><b>${i+1}</b></div>`).join('')}</div>${nf<F.length?`<p class="nota">${X?'Cada estrela cola uma figurinha.':'A cada três estrelas, uma figurinha.'}</p>`:''}${X?'':`<p class="nota">Este clube tem os jogos montados com os dados dele. O álbum completo, com ídolos e escalações, por enquanto é o do Atlético-MG.</p>`}`}</main>`}
const fig=(c,f,i,cls)=>`<div class="fig ${cls||''}"><div class="ff" style="background:${pano(c)}">${f.e?escudo(c,58):`<strong class="${String(f.b).length>3?'p':''}">${esc(f.b)}</strong>`}</div><b>${esc(f.t)}</b><span>${esc(f.d)}</span></div>`;
function vJogo(){const g=JOGOS[J.k];tema(J.c);return `${topo(g.n,'sai')}<main class="jogo j-${J.k}">${UI.como?`<div class="cartao como"><h2>Como joga</h2><p>${g.como}</p><button class="bt" data-a="vai" data-foco>Começar</button></div>`:g.tela()}</main>`}
function vFim(){const f=UI.f,c=f.c;tema(c);return `${topo(JOGOS[f.k].n,'clube',c.n)}<main class="fim">${f.e?`<div class="papel" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i*173)%1400}ms;background:${[c.c1,c.c2,'#fff'][i%3]}"></i>`).join('')}</div>`:''}
  <div class="cartao">${estrelas(f.e)}<h1>${esc(f.tit)}</h1><p>${esc(f.txt)}</p>${f.ac?`<p><b>+${f.ac} ${f.ac===1?'acerto':'acertos'}</b> ${S.rk.tk?'no ranking':'guardados para o ranking'}</p>`:''}${f.niv?`<p class="subiu">Novo nível: <b>${f.niv}</b></p>`:''}${f.completo?`<p class="subiu"><b>Álbum ${doC(c)} completo!</b></p>`:''}${f.extra}</div>
  ${f.novas.length?`<h2 class="lt">${f.novas.length>1?'Figurinhas novas':'Figurinha nova'}</h2><div class="album">${f.novas.map((x,i)=>fig(c,x,i,'nova')).join('')}</div>`:''}
  <div class="acoes">${f.dia?'':`<button class="bt" data-a="jogar" data-v="${f.k}" data-foco>Jogar de novo</button>`}<button class="bt vazio" data-a="rank">Ver o ranking</button><button class="bt vazio" data-a="parte">Compartilhar</button><button class="bt vazio" data-a="${f.dia?'home':'clube'}" data-v="${esc(c.n)}">${f.dia?'Voltar ao início':c===BR?'Voltar ao Modo Brasil':'Voltar ao álbum'}</button></div><p class="aviso centro" id="av" role="status"></p></main>`}
let vAnt='';
function render(){const k=UI.v+(UI.c?UI.c.n:'')+(J&&UI.v==='jogo'?J.k:''),y=scrollY,fo=document.activeElement,fa=fo&&fo.dataset&&fo.dataset.a?[fo.dataset.a,fo.dataset.v]:null;
  app.innerHTML={home:vHome,clube:vClube,jogo:vJogo,fim:vFim,rank:vRank}[UI.v]();if(k!==vAnt){scrollTo(0,0);app.classList.remove('entra');void app.offsetWidth;app.classList.add('entra')}else scrollTo(0,y);
  const alvo=app.querySelector('[data-foco]')||(k===vAnt&&fa&&[...app.querySelectorAll(`[data-a="${fa[0]}"]`)].find(b=>(b.dataset.v||'')===(fa[1]||'')));if(alvo&&(fa||UI.v!=='home'))alvo.focus({preventScroll:true});vAnt=k;
  if(UI.v==='rank')rkCarrega();
  if(UI.v==='jogo'&&!UI.como&&JOGOS[J.k].depois)JOGOS[J.k].depois()}

/* ---------- ações ---------- */
const AC_={
  home(){UI.v='home';UI.c=null;J=null},som(){S.som=S.som?0:1;salva();SOM.tap()},canta(){SOM.galo()},
  clube(n){UI.v='clube';UI.c=clube(n);J=null;S.ult=n;salva();SOM.tap()},
  uf(u){UI.uf=UI.uf===u?null:u;UI.q='';SOM.tap();UI.rola=1},
  jogar(v){const[k,op]=v.split(':'),c=k==='mist'||k==='mapa'||k==='duelo'?BR:UI.c||(UI.f&&UI.f.c)||BR;if(op==='dia'&&S.dia.d===hojeISO()&&S.dia.ok!==null){UI.v='clube';UI.c=BR;return}
    UI.c=c;const p=prog(c.n),ja=p.j[k]&&p.j[k].n;J=Object.assign(JOGOS[k].ini(c,op),{k,c});if(k==='mist'&&!J.dia)J.dia=false;UI.v='jogo';UI.como=!ja&&!DEV;SOM.tap()},
  rank(n){rkU.cl=n||null;rkU.msg='';if(!n&&UI.v==='home')UI.c=null;UI.v='rank';J=null;SOM.tap()},rkSem(v){rkU.sem=+v;SOM.tap()},
  async rkSai(){if(rkInd){rkU.msg='Enviando seus acertos. Tente de novo em instantes.';return}rkInd=true;try{await rpc('bnf_fan_sai',{p_token:S.rk.tk});S.rk=novoSave().rk;salva();rkU.msg='Você saiu do ranking e seus acertos foram apagados.'}catch(e){rkU.msg=RKM.rede}rkInd=false;if(UI.v==='rank')render()},
  vai(){UI.como=null;if(J.t0)J.t0=Date.now()},sai(){paraRelogio();const n=J.c.n,dia=J.dia;if(dia)AC_.home();else AC_.clube(n)},
  parte(){const f=UI.f,t=(f.parte||`Fanático · ${f.c.n} · ${JOGOS[f.k].n}\n${'⭐'.repeat(f.e)||'Sem estrela'}\n${f.txt}`)+'\n'+location.href.split('#')[0],av=x=>{const a=document.getElementById('av');if(a)a.textContent=x};
    if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>av('Copiado.'),()=>av('Não foi possível copiar.'));else av('Este navegador não deixa copiar.')}
};
function act(a,v){const g=UI.v==='jogo'&&!UI.como&&J&&JOGOS[J.k].a[a];if(g)g(v);else if(AC_[a]){if(UI.v==='jogo'&&!['sai','vai','som'].includes(a))return;AC_[a](v);if(a==='parte')return}else return;render();
  if(UI.rola){UI.rola=0;const l=document.getElementById('bl');if(UI.uf&&l)l.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b.dataset.v)});
document.addEventListener('input',e=>{const q=e.target.dataset&&e.target.dataset.q;if(!q)return;const l=document.getElementById('bl');if(q==='home'){UI.q=e.target.value;l.innerHTML=listaHome()}else{J.f=e.target.value;l.innerHTML=JOGOS.mist.sug()}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches('g[data-a]')){e.preventDefault();act(t.dataset.a,t.dataset.v);return}
  if(UI.v==='jogo'&&!UI.como&&J.k==='termo'){if(e.key==='Enter'){e.preventDefault();act('ok')}else if(e.key==='Backspace'){e.preventDefault();act('del')}else{const l=e.key.length===1&&letras(e.key);if(l)act('tec',l)}}});
render();rkEnvia();
if(DEV)window.__fan={get J(){return J},get UI(){return UI},get S(){return S},act,render};
