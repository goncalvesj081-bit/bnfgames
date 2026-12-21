/* DIRETORIA · adeus: quando o presidente deixa o clube por um convite, a torcida se despede com um mosaico.
   adeusDados(G) junta o legado antes da troca; adeusShow(D) abre a tela por cima de tudo (fora do render). */

function adeusDados(G){const c=G.clubs[G.clube],T=trofeus(G),H=G.torcH||[],t0=H.length?H[0].t:0,ar=G.arena&&G.arena.f>=3?G.arena.nome:null;
  const d0=G.hist.length?G.hist[0].div:c.div,nome=(S.nome||'Presidente').trim(),ult=nome.split(/\s+/).pop();
  return {n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,pres:nome,ult,a0:G.hist.length?G.hist[0].ano:G.ano,a1:G.ano,temps:G.hist.length,T,t0,t1:G.torc||0,d0,d1:c.div,
    cx:Math.max(0,G.cx)+(G.apl?G.apl.v:0),dv:(G.divs||[]).reduce((a,d)=>a+Math.max(0,d.saldo),0),ar,id:(G.idolos||[]).slice(-3).map(x=>x.n),amb:Object.keys(G.amb||{}).length}}

const adeusLuz=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 0;const v=parseInt(m[1],16);return ((v>>16)*.299+((v>>8)&255)*.587+(v&255)*.114)/255};
const adeusRGB=h=>{const v=parseInt((h||'#000000').slice(1),16);return [v>>16,(v>>8)&255,v&255]};

function adeusShow(D,novo){
  const ov=document.createElement('div');ov.className='adeus';
  ov.innerHTML=`<canvas></canvas><button class="adeus-x" type="button">Pular</button><div class="adeus-card"></div>`;
  document.body.appendChild(ov);const cv=ov.querySelector('canvas'),ctx=cv.getContext('2d'),card=ov.querySelector('.adeus-card');
  const dpr=Math.min(2,window.devicePixelRatio||1);let W,Hh,cols,rows,cs,gx,gy,sx0,sy0;
  function size(){W=ov.clientWidth;Hh=ov.clientHeight;cv.width=W*dpr;cv.height=Hh*dpr;cv.style.width=W+'px';cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    cs=Math.max(6,Math.min(11,Math.floor(W/56)));cols=Math.floor((W-16)/cs);rows=Math.floor(Hh*.52/cs);gx=Math.floor((W-cols*cs)/2);gy=Math.floor(Hh*.1)}
  size();
  /* mosaicos: cada um é uma grade de cores, desenhada com texto num canvas pequeno e lida pixel a pixel */
  const bg=D.c1||'#0B6E4F',fg2=D.c2&&D.c2.toLowerCase()!==bg.toLowerCase()?D.c2:(adeusLuz(bg)>.6?'#111111':'#FFFFFF'),txt=adeusLuz(bg)>.6?'#111111':'#FFFFFF';
  function mosaico(l1,l2,fundo,letra,faixa){const o=document.createElement('canvas');o.width=cols;o.height=rows;const x=o.getContext('2d');
    x.fillStyle=fundo;x.fillRect(0,0,cols,rows);x.fillStyle=faixa;x.fillRect(0,0,cols,2);x.fillRect(0,rows-2,cols,2);
    x.fillStyle=letra;x.textAlign='center';x.textBaseline='middle';
    const fit=(s,hMax,y)=>{let h=hMax;x.font=`900 ${h}px Arial Black, Arial, sans-serif`;while(h>5&&x.measureText(s).width>cols-4){h--;x.font=`900 ${h}px Arial Black, Arial, sans-serif`}x.fillText(s,cols/2,y)};
    if(l2){fit(l1,Math.floor(rows*.36),rows*.3);fit(l2,Math.floor(rows*.36),rows*.7)}else fit(l1,Math.floor(rows*.55),rows/2);
    const px=x.getImageData(0,0,cols,rows).data,out=[];for(let i=0;i<cols*rows;i++)out.push([px[i*4],px[i*4+1],px[i*4+2]]);return out}
  const tot=D.T.length;
  const M=[mosaico('OBRIGADO',D.ult.toUpperCase(),bg,txt,fg2),
    mosaico(tot?`${tot} ${tot===1?'TAÇA':'TAÇAS'}`:`${D.a0}–${D.a1}`,tot?`${D.a0}–${D.a1}`:null,fg2,adeusLuz(fg2)>.6?'#111111':'#FFFFFF',bg),
    mosaico(D.sg||D.n.slice(0,3).toUpperCase(),'♥',bg,txt,fg2)];
  /* torcida: cada célula é uma pessoa segurando um cartão */
  const seed=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
  const base=[];for(let i=0;i<cols*rows;i++){const r=seed(i,1);base.push(r<.3?adeusRGB(bg).map(v=>v*.35):r<.5?adeusRGB(fg2).map(v=>v*.3):[30+r*30,30+r*30,38+r*30])}
  const T0=performance.now(),FLIP=.35,ONDA=1.1;
  /* quando cada mosaico entra (onda da esquerda para a direita) */
  const fases=[{t:1.6,m:0},{t:6.2,m:1},{t:10.2,m:2}];
  const parts=[];let fim=false,cardOn=false,raf;
  function corDe(i,t){let cor=base[i],prev=base[i],tf=-1;const c=i%cols,r=Math.floor(i/cols),atraso=c/cols*ONDA+r/rows*.25;
    for(const f of fases){const ti=f.t+atraso;if(t>=ti){prev=cor;cor=M[f.m][i];tf=ti}}
    if(tf<0)return {cor,s:1};const k=(t-tf)/FLIP;if(k>=1)return {cor,s:1};return k<.5?{cor:prev,s:1-k*2}:{cor,s:(k-.5)*2}}
  function pal(cor,i,t){const n=.9+seed(i,3)*.18;return `rgb(${cor.map(v=>Math.min(255,Math.round(v*n))).join(',')})`}
  function sinalizador(){const lado=Math.random()<.5?0:1,x=lado?W-gx-Math.random()*W*.25:gx+Math.random()*W*.25,y=gy+rows*cs*(.2+Math.random()*.7);
    for(let k=0;k<18;k++)parts.push({x,y,vx:(Math.random()-.5)*40,vy:-30-Math.random()*60,v:1,c:Math.random()<.7?'255,80,40':'255,200,80',r:1+Math.random()*2.5})}
  function papel(){for(let k=0;k<4;k++)parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*20,vy:30+Math.random()*50,v:1,c:Math.random()<.5?adeusRGB(bg).join(','):adeusRGB(fg2).join(','),r:2+Math.random()*2,pap:1,rot:Math.random()*6})}
  let last=T0;
  function quadro(now){const t=(now-T0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    /* céu e refletores */
    const g=ctx.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#04070c');g.addColorStop(.6,'#0b1420');g.addColorStop(1,'#0e2a1a');ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
    const acende=Math.min(1,t/1.2);[[W*.08,gy*.35],[W*.92,gy*.35]].forEach(([x,y])=>{const rg=ctx.createRadialGradient(x,y,2,x,y,W*.7);rg.addColorStop(0,`rgba(255,250,220,${.55*acende})`);rg.addColorStop(.25,`rgba(255,250,220,${.12*acende})`);rg.addColorStop(1,'rgba(255,250,220,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,Hh)});
    /* gramado */
    const gy2=gy+rows*cs+10;ctx.fillStyle='#0f4d2a';ctx.fillRect(0,gy2,W,Hh-gy2);for(let k=0;k<8;k++){ctx.fillStyle=k%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';ctx.fillRect(0,gy2+k*(Hh-gy2)/8,W,(Hh-gy2)/8)}
    ctx.fillStyle='#1c2430';ctx.fillRect(gx-6,gy-6,cols*cs+12,rows*cs+12);
    /* arquibancada */
    for(let i=0;i<cols*rows;i++){const c=i%cols,r=Math.floor(i/cols),{cor,s}=corDe(i,t);let col=pal(cor,i,t);
      if(t<fases[0].t+.4&&seed(i,Math.floor(t*6))<.012)col='#fffbe6';
      else if(t>fases[0].t+ONDA+1&&seed(i,Math.floor(t*4)+9)<.004)col='#ffffff';
      const h=(cs-1)*s;ctx.fillStyle=col;ctx.fillRect(gx+c*cs,gy+r*cs+(cs-1-h)/2,cs-1,Math.max(.5,h))}
    /* efeitos */
    if(t>fases[0].t+ONDA&&Math.random()<.06)sinalizador();if(t>fases[1].t&&Math.random()<.5)papel();
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.pap){p.rot+=dt*4;p.v-=dt*.12}else{p.vy+=20*dt;p.v-=dt*.9}}
    for(let k=parts.length-1;k>=0;k--)if(parts[k].v<=0||parts[k].y>Hh+20)parts.splice(k,1);
    parts.forEach(p=>{ctx.fillStyle=`rgba(${p.c},${Math.max(0,p.v)})`;if(p.pap){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}});
    if(t>fases[2].t+ONDA+.6&&!cardOn){cardOn=true;mostraCard()}
    if(!fim)raf=requestAnimationFrame(quadro)}
  const sons=[[0,'apito'],[fases[0].t+.6,'gol'],[fases[1].t+.6,'gol']];const tms=sons.map(([s,k])=>setTimeout(()=>snd(k),s*1000));
  function mostraCard(){const lin=[];
    lin.push(`<div class="adeus-t">${esc(D.pres)}</div><div class="adeus-s">${esc(D.n)} · ${D.a0}–${D.a1} · ${D.temps} temporada${D.temps===1?'':'s'}</div>`);
    if(D.d0!==D.d1)lin.push(`<div class="adeus-l"><span>Do começo ao fim</span><b>${DIVS[D.d0].n} → ${DIVS[D.d1].n}</b></div>`);
    if(D.T.length){const cont={};D.T.forEach(x=>cont[x.n]=(cont[x.n]||0)+1);lin.push(`<div class="adeus-l"><span>Taças</span><b>${Object.entries(cont).map(([n,q])=>(q>1?q+'× ':'')+esc(n)).join(' · ')}</b></div>`)}
    if(D.t1)lin.push(`<div class="adeus-l"><span>Torcida</span><b><i data-de="${D.t0}" data-ate="${D.t1}">${torcC(D.t0)}</i>${D.t0&&D.t1>D.t0?` <small>(+${Math.round((D.t1/D.t0-1)*100)}%)</small>`:''}</b></div>`);
    if(D.ar)lin.push(`<div class="adeus-l"><span>Estádio</span><b>${esc(D.ar)}</b></div>`);
    if(D.id.length)lin.push(`<div class="adeus-l"><span>Ídolos</span><b>${D.id.map(esc).join(', ')}</b></div>`);
    lin.push(`<div class="adeus-l"><span>Deixou no clube</span><b>${mi(D.cx)} e dívida ${D.dv?mi(D.dv):'zero'}</b></div>`);
    lin.push(`<button class="adeus-go" type="button">Seguir para o ${esc(novo)}</button>`);
    card.innerHTML=lin.map((h,i)=>`<div class="adeus-in" style="animation-delay:${i*.45}s">${h}</div>`).join('');card.classList.add('on');
    card.querySelector('.adeus-go').onclick=fecha;
    const el=card.querySelector('i[data-ate]');if(el){const a=+el.dataset.de,b=+el.dataset.ate,t0=performance.now()+700;const up=n=>{const k=Math.max(0,Math.min(1,(n-t0)/1600));el.textContent=torcC(Math.round((a+(b-a)*(1-Math.pow(1-k,3)))/1e3)*1e3);if(k<1&&!fim)requestAnimationFrame(up)};requestAnimationFrame(up)}}
  function fecha(){if(fim)return;fim=true;cancelAnimationFrame(raf);tms.forEach(clearTimeout);ov.classList.add('sai');setTimeout(()=>ov.remove(),450)}
  ov.querySelector('.adeus-x').onclick=()=>{if(!cardOn){cardOn=true;mostraCard();parts.length=0;fases.forEach(f=>f.t-=99)}else fecha()};
  raf=requestAnimationFrame(quadro)}
