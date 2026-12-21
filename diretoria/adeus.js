/* DIRETORIA · adeus: quando o presidente deixa o clube por um convite, a despedida vem em cartões.
   1 a torcida forma o mosaico com o escudo; 2 a década ano a ano; 3 a torcida que cresceu; 4 o que fica no clube;
   5 a capa do jornal cai na mesa. adeusDados(G) junta o legado antes da troca; adeusShow(D,novo) abre por cima de tudo. */

function adeusLinha(r,clube){const ti=[];if(r.campeao)ti.push(DIVS[r.div].n);if(r.copaCamp===clube)ti.push('Copa do Brasil');if(r.contCamp&&CONT[r.contCamp])ti.push(CONT[r.contCamp].n);if(r.mund)ti.push('Mundial');
  if(ti.length)return {t:'Campeão: '+ti.join(' · ')+(r.subiu?' · acesso':''),b:1,n:ti.length};
  if(r.subiu)return {t:`Acesso à ${DIVS[r.novaDiv]?DIVS[r.novaDiv].n:'divisão de cima'}`,b:1,n:0};
  if(r.caiu)return {t:`${DIVS[r.div].n}: rebaixado`,b:0,n:0};
  return {t:`${DIVS[r.div].n}: ${r.posTxt||r.pos+'º lugar'}`,b:0,n:0}}
function adeusDados(G){const c=G.clubs[G.clube],T=trofeus(G),H=G.torcH||[],ar=G.arena&&G.arena.f>=3?G.arena.nome:null;
  const nome=(S.nome||'Presidente').trim();
  return {n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,cid:c.cid||'',pres:nome,presT:typeof PRES==='function'?PRES():'Presidente',a0:G.hist.length?G.hist[0].ano:G.ano,a1:G.ano,temps:G.hist.length,T,
    t0:H.length?H[0].t:0,t1:G.torc||0,th:H.filter(x=>!x.ini).map(x=>[x.ano,x.t]),d0:G.hist.length?G.hist[0].div:c.div,d1:c.div,dv0:G.divIni||0,
    cx:Math.max(0,G.cx)+(G.apl?G.apl.v:0),dv:(G.divs||[]).reduce((a,d)=>a+Math.max(0,d.saldo),0),ar,arAno:G.arena&&G.arena.ano||null,
    id:(G.idolos||[]).slice(-4).map(x=>x.n),tl:G.hist.map(r=>Object.assign({a:r.ano},adeusLinha(r,G.clube)))}}

const adeusLuz=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 0;const v=parseInt(m[1],16);return ((v>>16)*.299+((v>>8)&255)*.587+(v&255)*.114)/255};
const adeusMix=(a,b,k)=>{const p=x=>{const v=parseInt((x||'#000000').slice(1),16);return [v>>16,(v>>8)&255,v&255]},A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};

function adeusShow(D,novo,rever){
  const c1=D.c1||'#0B6E4F',c2=D.c2&&D.c2.toLowerCase()!==c1.toLowerCase()?D.c2:(adeusLuz(c1)>.6?'#111111':'#FFFFFF');
  const esc1={n:D.n,sg:D.sg,c1,c2:D.c2||c2},tot=D.T.length,cont={};D.T.forEach(x=>cont[x.n]=(cont[x.n]||0)+1);
  const titTxt=Object.entries(cont).map(([n,q])=>(q>1?q+'× ':'')+n).join(' · ');
  const escala=D.d0!==D.d1?`${D.d0}→${D.d1}`:DIVS[D.d1].n;
  const fundo=`linear-gradient(160deg,${c1} 0%,${adeusMix(c1,'#000000',.45)} 58%,#0E3B2E 100%)`;
  const ov=document.createElement('div');ov.className='adeus';ov.style.setProperty('--c1',c1);ov.style.setProperty('--fundo',fundo);
  const N=5,th=D.th||[],mx=Math.max(1,...th.map(x=>x[1]));
  ov.innerHTML=`<div class="ad-bars">${Array.from({length:N},()=>'<i><b></b></i>').join('')}</div><button class="ad-x" type="button">Pular</button><div class="ad-ctl"><button type="button" data-ad="v" aria-label="Voltar">◀</button><button type="button" data-ad="p" aria-label="Pausar">❚❚</button><button type="button" data-ad="a" aria-label="Avançar">▶</button></div>
  <section class="ad-c ad-mo"><div class="ad-luz"><i></i><i></i><i></i></div><div class="ad-st"><canvas></canvas><div class="ad-esc">${escudo(esc1,150)}</div><div class="ad-ob"><b>OBRIGADO</b><span>${D.a0} · ${D.a1}</span></div></div><div class="ad-leg">A torcida do ${esc(D.n)} se despede</div></section>
  <section class="ad-c ad-rt"><div class="ad-k">A sua ${D.temps>=10?'década':'passagem'} no ${esc(D.n)}</div><div class="ad-n"><b data-n="${tot}">0</b><small>${tot===1?'TAÇA LEVANTADA':'TAÇAS LEVANTADAS'}</small></div>
    <div class="ad-tl">${(D.tl||[]).map((x,i)=>`<div class="${x.b?'big':''}" style="--d:${.9+i*.42}s"><em>${x.a}</em>${esc(x.t)}</div>`).join('')}</div></section>
  <section class="ad-c ad-rt"><div class="ad-k">A torcida que você deixa</div><div class="ad-n"><b data-t0="${D.t0}" data-t1="${D.t1}">${torcC(D.t0||D.t1)}</b><small>TORCEDORES${D.t0&&D.t1>D.t0?` · <span class="go">+${Math.round((D.t1/D.t0-1)*100)}%</span>`:''}</small></div>
    ${th.length>1?`<div class="ad-gr">${th.map(([a,t],i)=>`<div style="--h:${Math.max(4,Math.round(t/mx*100))}%;--d:${.6+i*.12}s"><i></i><span>${String(a).slice(2)}</span></div>`).join('')}</div>`:''}
    <div class="ad-sub">${D.t0?`Eram ${torcC(D.t0)} quando você chegou. Estimativa do jogo.`:'Estimativa do jogo.'}</div></section>
  <section class="ad-c ad-rt"><div class="ad-k">O que fica no ${esc(D.n)}</div>
    <div class="ad-fica">${D.ar?`<div style="--d:.5s"><span>Estádio</span><b>${esc(D.ar)}</b></div>`:''}${D.id.length?`<div style="--d:.9s"><span>Ídolos</span><b>${D.id.map(esc).join(', ')}</b></div>`:''}
    ${titTxt?`<div style="--d:1.3s"><span>Taças</span><b>${esc(titTxt)}</b></div>`:''}<div style="--d:1.7s"><span>No caixa</span><b>${mi(D.cx)}</b></div><div style="--d:2.1s"><span>Dívida</span><b>${D.dv?mi(D.dv):'zero'}</b></div></div></section>
  <section class="ad-c ad-mesa"><div class="ad-jn">
    <div class="ad-mast"><b>Diário do Torcedor</b><div><span>Edição especial</span><span>${esc(D.cid||D.n)} · ${D.a1}</span></div></div>
    <h1>Obrigado, ${esc(D.presT.toLowerCase())}</h1>
    <p class="ad-lead">${esc(D.pres)} deixa o ${esc(D.n)} depois de ${D.temps} temporada${D.temps===1?'':'s'}${D.d0!==D.d1?`: pegou o clube na ${DIVS[D.d0].n} e entrega na ${DIVS[D.d1].n}`:''}${tot?`, com ${tot} taça${tot===1?'':'s'} na sala de troféus`:''}.</p>
    <div class="ad-foto"><div class="ad-cr"></div><div class="ad-fe">${escudo(esc1,96)}</div><div class="ad-cap">A torcida estendeu o mosaico no último jogo da gestão.</div></div>
    <div class="ad-cols"><div><b>${tot}</b><span>taças</span></div><div><b>${esc(escala)}</b><span>${D.d0!==D.d1?'a escalada':'divisão'}</span></div><div><b>${mi(D.cx).replace('R$ ','')}</b><span>em caixa</span></div></div>
    <p class="ad-tx">Quando assumiu, em ${D.a0}, o clube ${D.dv0?`devia ${mi(D.dv0)}`:'tinha tudo por fazer'} e jogava a ${DIVS[D.d0].n}. Deixa ${tot?`${tot} taça${tot===1?'':'s'}`:'um time organizado'}${D.ar?`, o ${esc(D.ar)}`:''}${D.id.length?`, ídolos como ${esc(D.id.slice(0,2).join(' e '))}`:''} e ${mi(D.cx)} em caixa. ${D.t0&&D.t1>D.t0?`A torcida passou de ${torcC(D.t0)} para ${torcC(D.t1)}. `:''}${rever?'':`O próximo desafio é o ${esc(novo)}.`}</p>
  </div><button class="ad-go" type="button">${rever?'Fechar':`Seguir para o ${esc(novo)} ▸`}</button></section>`;
  document.body.appendChild(ov);
  const cs=[...ov.querySelectorAll('.ad-c')],bars=[...ov.querySelectorAll('.ad-bars b')],pb=ov.querySelector('[data-ad="p"]');let at=-1,fim=false,raf=null,tk=null,el=0,last=0,pausa=false;const tms=[];
  const DUR=[10,6+(D.tl||[]).length*.5,9.5,9,0];
  /* relógio próprio: a barra anda só sem pausa; a pausa também congela as animações de CSS */
  function tick(n){if(fim)return;const dt=last?Math.min(.1,(n-last)/1000):0;last=n;if(!pausa&&DUR[at]){el+=dt;bars[at].style.width=Math.min(100,el/DUR[at]*100)+'%';if(el>=DUR[at]){vai(at+1);return tk=requestAnimationFrame(tick)}}tk=requestAnimationFrame(tick)}
  function pausar(v){pausa=v==null?!pausa:v;ov.classList.toggle('pausa',pausa);pb.textContent=pausa?'▶':'❚❚';pb.setAttribute('aria-label',pausa?'Continuar':'Pausar');pb.classList.toggle('on',pausa)}
  function vai(i){if(fim||i<0||i>=N||i===at)return;at=i;el=0;cs.forEach((c,k)=>{c.classList.toggle('on',k===i);c.classList.toggle('foi',k<i)});
    bars.forEach((b,k)=>{b.style.transition='none';b.style.width=k<i||(k===i&&!DUR[i])?'100%':'0%'});
    cs[i].querySelectorAll('[data-n]').forEach(el=>conta(el,0,+el.dataset.n,1400,v=>String(Math.round(v))));
    cs[i].querySelectorAll('[data-t1]').forEach(el=>conta(el,+el.dataset.t0||0,+el.dataset.t1,1800,v=>torcC(Math.round(v/1e3)*1e3)));
    if(i===0)mosaico();if(i===N-1)tms.push(setTimeout(()=>snd('apito'),900));ov.querySelector('.ad-x').style.display=i===N-1?'none':'';ov.querySelector('.ad-ctl').style.display=i===N-1?'none':''}
  function conta(el,a,b,ms,f){const t0=performance.now()+500;const up=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms));el.textContent=f(a+(b-a)*(1-Math.pow(1-k,3)));if(k<1&&!fim)requestAnimationFrame(up)};requestAnimationFrame(up)}
  /* mosaico: cartões da torcida virando em onda até formar o escudo */
  function mosaico(){const mo=ov.querySelector('.ad-mo');mo.classList.remove('pronto');cancelAnimationFrame(raf);
    const st=mo.querySelector('.ad-st'),cv=st.querySelector('canvas'),x=cv.getContext('2d'),dpr=Math.min(3,window.devicePixelRatio||1),W=st.clientWidth,H=st.clientHeight;
    cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);const s=Math.max(7,Math.round(W/42)),cols=Math.floor(W/s),rows=Math.floor(H/s),ox=(W-cols*s)/2,oy=(H-rows*s)/2;
    const er=mo.querySelector('.ad-esc svg').getBoundingClientRect(),sr=st.getBoundingClientRect(),ex=er.left-sr.left,ey=er.top-sr.top,ew=er.width,eh=er.height;
    const dentro=(px,py)=>{const u=(px-ex)/ew,v=(py-ey)/eh;if(u<0||u>1||v<0||v>1)return false;if(v<.55)return u>.04&&u<.96;const q=(v-.55)/.45;return Math.abs(u-.5)<.46*(1-q*q)+.02};
    const pal=[c1,c2,'#1d2430','#e0ac69','#f1c27d',c1,'#c9ced6'],rnd=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
    const alvo=[],ini=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c,px=ox+c*s+s/2,py=oy+r*s+s/2;ini.push(pal[Math.floor(rnd(i)*pal.length)]);
      alvo.push(dentro(px,py)?c2:(r<2||r>=rows-2)?c2:c1)}
    const T0=performance.now(),ONDA=1.6,FL=.32;
    const quadro=n=>{const t=(n-T0)/1000;x.clearRect(0,0,W,H);
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c,ti=.8+c/cols*ONDA+r/rows*.35,k=(t-ti)/FL;let cor=k<.5?ini[i]:alvo[i],h=1;
        if(k>0&&k<1)h=Math.abs(1-k*2);if(k<=0&&rnd(i+Math.floor(t*8))<.004)cor='#ffffff';
        const hh=(s-2)*Math.max(.12,h),X=ox+c*s+1,Y=oy+r*s+1+(s-2-hh)/2;x.fillStyle=r%2?adeusMix(cor,'#000000',.07):cor;x.beginPath();if(x.roundRect)x.roundRect(X,Y,s-2,hh,1.5);else x.rect(X,Y,s-2,hh);x.fill()}
      if(t<4.5&&!fim)raf=requestAnimationFrame(quadro)};raf=requestAnimationFrame(quadro);
    tms.push(setTimeout(()=>{if(at===0){mo.classList.add('pronto');snd('gol')}},(.8+ONDA+.6)*1000))}
  function fecha(){if(fim)return;fim=true;cancelAnimationFrame(tk);window.removeEventListener('popstate',volta);if(hist&&history.state&&history.state.adeus)history.back();tms.forEach(clearTimeout);cancelAnimationFrame(raf);ov.classList.add('sai');setTimeout(()=>ov.remove(),450)}
  ov.addEventListener('click',e=>{if(e.target.closest('.ad-go')){fecha();return}if(e.target.closest('.ad-x')){vai(N-1);return}const b=e.target.closest('[data-ad]');
    if(b){const k=b.dataset.ad;if(k==='p')pausar();else vai(k==='v'?at-1:at+1);return}if(at===N-1)return;
    const r=ov.getBoundingClientRect();if(e.clientX-r.left<r.width*.3)vai(at-1);else vai(at+1)});
  /* o voltar do celular recua um cartão; no primeiro, fecha */
  let hist=false;try{history.pushState({adeus:1},'');hist=true}catch(e){}
  function volta(){if(fim)return;if(at>0){vai(at-1);try{history.pushState({adeus:1},'')}catch(e){}}else{hist=false;fecha()}}
  window.addEventListener('popstate',volta);
  tms.push(setTimeout(()=>snd('apito'),200));vai(0);tk=requestAnimationFrame(tick)}

/* rever a despedida de um clube antigo (Carreira do presidente, aba Clube) */
/* saves anteriores à 1.22.2 não guardaram o começo da passagem: a dívida inicial vem da galeria (div0) e a divisão de
   2027 vem da lista de clubes. O resultado fica gravado em S.carr[i].ad, para não depender mais disso. */
function adeusFix(x){let D=x.ad;
  if(!D||!D.tl){const c=x.id!=null?S.g.clubs[x.id]:S.g.clubs.find(k=>k.n===x.n),L=c&&c.leg,nome=(S.nome||'Presidente').trim(),T=(x.tit||[]).map(t=>({n:t.replace(/ \d{4}$/,''),ano:+(t.match(/\d{4}$/)||[0])[0]}));
    const anos={};T.forEach(t=>(anos[t.ano]=anos[t.ano]||[]).push(t.n));
    D=Object.assign({n:x.n,sg:x.sg,c1:x.c1,c2:x.c2,cid:c&&c.cid||'',pres:nome,presT:PRES(),a0:x.a0,a1:x.a1,temps:x.temps,T,t0:0,t1:L&&L.torc||0,th:[],d0:c?c.div:'A',d1:c?c.div:'A',dv0:0,
      cx:L?L.cx:0,dv:0,ar:L&&L.arena?L.arena.nome:null,id:[],tl:Object.keys(anos).sort().map(a=>({a:+a,t:'Campeão: '+anos[a].join(' · '),b:1}))},D||{});
    if(!D.tl)D.tl=[];if(!D.presT)D.presT=PRES()}
  if(!D.fix){const c=x.id!=null?CLUBES[x.id]:CLUBES.find(k=>k.n===x.n),hl=(typeof hallLe==='function'?hallLe():[]).find(h=>h.clube===x.n&&h.a0===x.a0&&h.a1===x.a1);
    if(c&&x.a0===2027)D.d0=c.div;else if(D.tl&&D.tl.length){const ds=D.T.map(t=>DORD.indexOf((Object.keys(DIVS).find(k=>DIVS[k].n===t.n))||'A')).filter(v=>v>=0);if(ds.length&&!D.d0x)D.d0=DORD[Math.max(DORD.indexOf(D.d0),...ds)]}
    if(hl&&hl.div0!=null&&!D.dv0)D.dv0=hl.div0;D.fix=1;x.ad=D}
  return D}
function adeusRever(i){const x=(S.carr||[])[+i];if(!x)return;const D=adeusFix(x);save();adeusShow(D,meu().n,true)}
{const _p=postLoad;postLoad=function(){_p();if(S&&S.carr&&S.carr.length){S.carr.forEach(adeusFix);save()}}}
