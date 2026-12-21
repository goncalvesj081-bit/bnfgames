/* DIRETORIA · adeus: quando o presidente deixa o clube por um convite, a torcida se despede com um mosaico.
   adeusDados(G) junta o legado antes da troca; adeusShow(D) abre a tela por cima de tudo (fora do render). */

function adeusDados(G){const c=G.clubs[G.clube],T=trofeus(G),H=G.torcH||[],t0=H.length?H[0].t:0,ar=G.arena&&G.arena.f>=3?G.arena.nome:null;
  const d0=G.hist.length?G.hist[0].div:c.div,nome=(S.nome||'Presidente').trim(),ult=nome.split(/\s+/).pop();
  return {n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,pres:nome,ult,a0:G.hist.length?G.hist[0].ano:G.ano,a1:G.ano,temps:G.hist.length,T,t0,t1:G.torc||0,d0,d1:c.div,
    cx:Math.max(0,G.cx)+(G.apl?G.apl.v:0),dv:(G.divs||[]).reduce((a,d)=>a+Math.max(0,d.saldo),0),ar,id:(G.idolos||[]).slice(-3).map(x=>x.n),amb:Object.keys(G.amb||{}).length}}

const adeusLuz=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 0;const v=parseInt(m[1],16);return ((v>>16)*.299+((v>>8)&255)*.587+(v&255)*.114)/255};
const adeusRGB=h=>{const v=parseInt((h||'#000000').slice(1),16);return [v>>16,(v>>8)&255,v&255]};

/* texto em pixels: desenha num canvas pequeno e lê o alfa, sem borrão */
function adeusPx(txt,h,w){const o=document.createElement('canvas'),x=o.getContext('2d');x.font=`900 ${h}px Arial Black, Arial, sans-serif`;
  const tw=Math.ceil(w||x.measureText(txt).width)+2;o.width=tw;o.height=h+4;x.font=`900 ${h}px Arial Black, Arial, sans-serif`;x.textBaseline='middle';x.fillStyle='#fff';x.fillText(txt,1,(h+4)/2);
  const d=x.getImageData(0,0,tw,h+4).data,on=[];for(let y=0;y<h+4;y++)for(let i=0;i<tw;i++)if(d[(y*tw+i)*4+3]>110)on.push([i,y]);return {w:tw,h:h+4,on}}

function adeusShow(D,novo){
  const ov=document.createElement('div');ov.className='adeus';
  ov.innerHTML=`<canvas></canvas><button class="adeus-x" type="button">Pular</button><div class="adeus-card"></div>`;
  document.body.appendChild(ov);const cv=ov.querySelector('canvas'),ctx=cv.getContext('2d'),card=ov.querySelector('.adeus-card');
  /* tela de pixel art: desenha em resolução baixa (pc) e amplia em escala inteira, sem suavizar */
  const dpr=Math.min(3,window.devicePixelRatio||1),W=ov.clientWidth,Hh=ov.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);cv.style.width=W+'px';cv.style.height=Hh+'px';
  const sc=Math.max(2,Math.round(cv.width/(W>700?260:150))),VW=Math.ceil(cv.width/sc),VH=Math.ceil(cv.height/sc);
  const pc=document.createElement('canvas');pc.width=VW;pc.height=VH;const g=pc.getContext('2d');
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
  const CS=3,cols=Math.floor((VW-8)/CS),rows=Math.floor(VH*.44/CS),gx=Math.floor((VW-cols*CS)/2),gy=Math.round(VH*.15),sb=gy+rows*CS,ledY=sb+2,ledH=12,fy=ledY+ledH+2;
  const bg=D.c1||'#0B6E4F',fg2=D.c2&&D.c2.toLowerCase()!==bg.toLowerCase()?D.c2:(adeusLuz(bg)>.6?'#111111':'#FFFFFF'),txt=adeusLuz(bg)>.6?'#111111':'#FFFFFF';
  function mosaico(l1,l2,fundo,letra,faixa){const o=document.createElement('canvas');o.width=cols;o.height=rows;const x=o.getContext('2d');
    x.fillStyle=fundo;x.fillRect(0,0,cols,rows);x.fillStyle=faixa;x.fillRect(0,0,cols,2);x.fillRect(0,rows-2,cols,2);
    x.fillStyle=letra;x.textAlign='center';x.textBaseline='middle';
    const fit=(s,hMax,y)=>{let h=hMax;x.font=`900 ${h}px Arial Black, Arial, sans-serif`;while(h>5&&x.measureText(s).width>cols-4){h--;x.font=`900 ${h}px Arial Black, Arial, sans-serif`}x.fillText(s,cols/2,y)};
    if(l2==='♥'){fit(l1,Math.floor(rows*.42),rows*.32);const HT=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],k=Math.max(1,Math.floor(rows*.34/6)),hx=Math.round(cols/2-3.5*k),hy=Math.round(rows*.74-3*k);
      HT.forEach((ln,j)=>[...ln].forEach((ch,i)=>{if(ch==='X')x.fillRect(hx+i*k,hy+j*k,k,k)}))}
    else if(l2){fit(l1,Math.floor(rows*.36),rows*.3);fit(l2,Math.floor(rows*.36),rows*.7)}else fit(l1,Math.floor(rows*.55),rows/2);
    const px=x.getImageData(0,0,cols,rows).data,P=[fundo,letra,faixa].map(adeusRGB),out=[];/* cada cartão tem uma cor só: a mais próxima entre fundo, letra e faixa */
    for(let i=0;i<cols*rows;i++){const ry=Math.floor(i/cols);if(ry<2||ry>=rows-2){out.push(faixa);continue}let bi=0,bd=1e9;P.slice(0,2).forEach((c,k)=>{const d=(c[0]-px[i*4])**2+(c[1]-px[i*4+1])**2+(c[2]-px[i*4+2])**2;if(d<bd){bd=d;bi=k}});out.push([fundo,letra,faixa][bi])}return out}
  const tot=D.T.length;
  const M=[mosaico('OBRIGADO',D.ult.toUpperCase(),bg,txt,fg2),
    mosaico(tot?`${tot} ${tot===1?'TAÇA':'TAÇAS'}`:`${D.a0}–${D.a1}`,tot?`${D.a0}–${D.a1}`:null,fg2,adeusLuz(fg2)>.6?'#111111':'#FFFFFF',bg),
    mosaico(D.sg||D.n.slice(0,3).toUpperCase(),'♥',bg,txt,fg2)];
  const seed=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
  const SK=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac'],CAM=[bg,fg2,bg,'#d9d9d9','#3b4a6b',bg,fg2];
  const pess=[];for(let i=0;i<cols*rows;i++)pess.push({s:SK[Math.floor(seed(i,1)*SK.length)],c:CAM[Math.floor(seed(i,2)*CAM.length)],cab:seed(i,4)<.25?'#2b1d0e':null});
  const fases=[{t:1.8,m:0},{t:6.4,m:1},{t:10.4,m:2}],FLIP=.3,ONDA=1.2;
  function estado(i,t){const c=i%cols,r=Math.floor(i/cols),at=c/cols*ONDA+r/rows*.3;let m=-1,pm=-1,tf=-1;
    for(const f of fases){const ti=f.t+at;if(t>=ti){pm=m;m=f.m;tf=ti}}const k=tf<0?1:(t-tf)/FLIP;return {m,pm,k}}
  /* LED do placar */
  const ledT=adeusPx(`  ★ OBRIGADO, ${D.pres.toUpperCase()} ★ ${D.n.toUpperCase()} ${D.a0}–${D.a1} ★ ${tot} ${tot===1?'TAÇA':'TAÇAS'} ★ `,8);
  /* estrelas fixas */
  const EST=[];for(let k=0;k<70;k++)EST.push([Math.floor(seed(k,7)*VW),Math.floor(seed(k,8)*(gy-8)),seed(k,9)]);
  const parts=[];let fim=false,cardOn=false,raf;const T0=performance.now();let last=T0;
  const torres=[Math.round(VW*.12),Math.round(VW*.88)];
  function sinal(){const c=Math.floor(Math.random()*cols),r=Math.floor(rows*(.15+Math.random()*.8));const x=gx+c*CS+1,y=gy+r*CS;
    for(let k=0;k<14;k++)parts.push({x,y,vx:(Math.random()-.5)*6,vy:-6-Math.random()*10,v:1,tp:'fumo',d:.25+Math.random()*.2});parts.push({x,y,v:1,tp:'fogo',d:.35})}
  function fogos(){const x=VW*(.2+Math.random()*.6),y=gy*(.25+Math.random()*.5),cs=[bg,fg2,'#ffd34d'],c=cs[Math.floor(Math.random()*3)];
    for(let k=0;k<26;k++){const a=k/26*Math.PI*2,sp=14+Math.random()*10;parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,v:1,tp:'fg',c,d:.6})}}
  function papel(){for(let k=0;k<1;k++)parts.push({x:Math.random()*VW,y:-2,vx:(Math.random()-.5)*6,vy:12+Math.random()*14,v:1,tp:'pp',c:[bg,fg2,'#ffd34d','#ffffff'][Math.floor(Math.random()*4)],d:.08})}
  function presidente(t){/* entra pelo túnel à esquerda, vai até o meio de campo e acena (sprite em 2x) */
    const Z=2,xb=Math.min(VW/2-7,-14+Math.max(0,t-2.5)*16),yb=fy+Math.round((VH-fy)*.3),anda=xb<VW/2-7,f=Math.floor(t*6)%2,x=0,y=0;
    const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(xb+a*Z),Math.round(yb+b*Z),w*Z,h*Z)};
    R(x-1,y+11,7,1,'rgba(0,0,0,.35)');
    R(x+1,y,3,1,'#2b1d0e');R(x+1,y+1,3,2,'#f1c27d');R(x,y+3,5,4,'#1c2333');R(x+2,y+3,1,2,'#ffffff');R(x+2,y+4,1,1,bg);
    if(anda){R(x+1,y+7,1,3,'#1c2333');R(x+3,y+7,1,3,'#1c2333');if(f){R(x,y+10,2,1,'#111');R(x+3,y+9,2,1,'#111')}else{R(x+1,y+10,2,1,'#111');R(x+2,y+10,2,1,'#111')}}
    else{R(x+1,y+7,1,3,'#1c2333');R(x+3,y+7,1,3,'#1c2333');R(x,y+10,2,1,'#111');R(x+3,y+10,2,1,'#111');
      if(f){R(x+5,y+1,1,3,'#1c2333');R(x+5,y,1,1,'#f1c27d')}else{R(x+5,y+2,1,2,'#1c2333');R(x+6,y+1,1,1,'#f1c27d')}}}
  function quadro(now){const t=(now-T0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    /* céu em faixas */
    const CE=['#05070f','#080c1a','#0c1226','#111a33','#172341'];const fb=Math.ceil(gy/CE.length);CE.forEach((c,k)=>R(0,k*fb,VW,fb,c));
    EST.forEach(([x,y,z])=>{if(Math.sin(t*2+z*20)>-.3)R(x,y,1,1,z>.8?'#ffffff':'#8fa3c7')});
    {const mx=Math.round(VW*.32),my=5;R(mx+1,my,5,7,'#e8e6d8');R(mx,my+1,7,5,'#e8e6d8');R(mx+2,my+2,1,1,'#c9c6b4');R(mx+4,my+4,2,1,'#c9c6b4');g.fillStyle='rgba(232,230,216,.08)';g.fillRect(mx-3,my-3,13,13)}
    /* refletores e fachos */
    const ac=Math.min(1,t/1.2);
    torres.forEach(x=>{g.fillStyle=`rgba(255,248,210,${.07*ac})`;g.beginPath();g.moveTo(x-5,gy-10);g.lineTo(x+5,gy-10);g.lineTo(x<VW/2?VW*.75:VW*.25,VH);g.lineTo(x<VW/2?VW*.35:VW*.65,VH);g.fill();
      R(x-1,gy-10,2,10,'#3a4152');[[14,.06],[9,.1],[6,.16]].forEach(([r,a])=>{g.fillStyle=`rgba(255,248,210,${a*ac})`;g.fillRect(x-r,gy-14-r/2,r*2,r)});
      R(x-6,gy-17,12,6,'#2a2f3a');for(let a=0;a<5;a++)for(let b=0;b<2;b++)R(x-5+a*2,gy-16+b*2,1,1,ac>.5?(seed(a+b*5,x)<.9?'#fffbe0':'#ffe58a'):'#555')});
    /* cobertura */
    R(gx-4,gy-6,cols*CS+8,4,'#2a3140');for(let x=gx-4;x<gx+cols*CS+4;x+=6)R(x,gy-6,1,4,'#3b4456');R(gx-4,gy-2,cols*CS+8,1,'#151a24');
    /* arquibancada */
    R(gx-4,gy-1,cols*CS+8,rows*CS+2,'#1a2029');
    for(let i=0;i<cols*rows;i++){const c=i%cols,r=Math.floor(i/cols),x=gx+c*CS,y=gy+r*CS,P=pess[i],{m,pm,k}=estado(i,t);
      const flash=(t<fases[0].t+.3&&seed(i,Math.floor(t*7))<.01)||(t>fases[0].t+ONDA+1&&seed(i,Math.floor(t*5)+11)<.003);
      if(m<0){/* torcedor: cabeça e camisa, pulando de leve */const pul=Math.sin(t*6+seed(i,5)*6)>.85?-1:0;
        R(x+1,y+pul,1,1,P.cab||P.s);R(x,y+1+pul,3,2,P.c);if(flash)R(x+1,y+pul,1,1,'#ffffff');continue}
      const cor=k<.5&&pm>=0?M[pm][i]:M[m][i],n=seed(i,3);
      if(k<1){const sq=k<.5?1-k*2:(k-.5)*2;if(sq<.4){R(x,y+1,3,1,cor)}else R(x,y,3,3,cor);continue}
      R(x,y,3,3,flash?'#ffffff':cor);if(n<.25)R(x+2,y+2,1,1,'rgba(0,0,0,.18)');else if(n>.9)R(x,y,1,1,'rgba(255,255,255,.12)')}
    /* placar de LED */
    R(0,ledY,VW,ledH,'#0b0b0b');for(let x=0;x<VW;x+=2)for(let y=ledY+1;y<ledY+ledH-1;y+=2)R(x,y,1,1,'#2a1d08');
    const off=Math.floor(t*18)%ledT.w;ledT.on.forEach(([a,b])=>{for(const rep of [0,ledT.w]){const x=a-off+rep;if(x>=0&&x<VW)R(x,ledY+b,1,1,'#ffc23a')}});
    R(0,ledY-1,VW,1,'#444b59');R(0,ledY+ledH,VW,1,'#444b59');
    /* gramado */
    for(let y=fy,k=0;y<VH;y+=6,k++)R(0,y,VW,6,k%2?'#2f8f3a':'#2a8334');
    R(0,fy+2,VW,1,'#e9f2e9');R(Math.floor(VW/2),fy+2,1,VH-fy,'#e9f2e9');
    {const cx=VW/2,cy=fy+(VH-fy)*.5,rx=VW*.17,ry=(VH-fy)*.22;for(let a=0;a<200;a++){const an=a/200*Math.PI*2;R(Math.round(cx+Math.cos(an)*rx),Math.round(cy+Math.sin(an)*ry),1,1,'#e9f2e9')}R(cx-1,cy,2,1,'#e9f2e9')}
    presidente(t);
    /* efeitos */
    if(t>fases[0].t+ONDA&&Math.random()<.05)sinal();if(t>fases[1].t+ONDA&&Math.random()<.025)fogos();if(t>fases[1].t&&Math.random()<.45)papel();
    for(const p of parts){if(p.tp==='fogo'){p.v-=dt/p.d/4}else{p.x+=(p.vx||0)*dt;p.y+=p.vy*dt;p.v-=dt*(p.tp==='pp'?.15:1/p.d/4);if(p.tp==='fg')p.vy+=10*dt}}
    for(let k=parts.length-1;k>=0;k--)if(parts[k].v<=0||parts[k].y>VH)parts.splice(k,1);
    parts.forEach(p=>{if(p.tp==='fumo')R(p.x,p.y,1,1,`rgba(170,170,180,${p.v*.6})`);else if(p.tp==='fogo'){const f=Math.random();R(p.x-1,p.y-1,2,2,f<.5?'#ff5a1f':'#ffd34d');R(p.x-2,p.y-3,4,3,`rgba(255,90,31,${.25*p.v})`)}
      else if(p.tp==='fg'){g.globalAlpha=Math.max(0,p.v);R(p.x,p.y,1,1,p.c);g.globalAlpha=1}else R(p.x,p.y,(p.x|0)%2?2:1,1,p.c)});
    /* amplia sem suavizar */
    ctx.imageSmoothingEnabled=false;ctx.drawImage(pc,0,0,VW*sc,VH*sc);
    if(t>fases[2].t+ONDA+.8&&!cardOn){cardOn=true;mostraCard()}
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
    lin.push(`<button class="adeus-go" type="button">Seguir para o ${esc(novo)} ▸</button>`);
    card.style.setProperty('--ac',bg);card.style.maxHeight=Math.max(220,Hh-(fy*sc/dpr)-34)+'px';
    card.innerHTML=lin.map((h,i)=>`<div class="adeus-in" style="animation-delay:${i*.45}s">${h}</div>`).join('');card.classList.add('on');
    card.querySelector('.adeus-go').onclick=fecha;
    const el=card.querySelector('i[data-ate]');if(el){const a=+el.dataset.de,b=+el.dataset.ate,t0=performance.now()+700;const up=n=>{const k=Math.max(0,Math.min(1,(n-t0)/1600));el.textContent=torcC(Math.round((a+(b-a)*(1-Math.pow(1-k,3)))/1e3)*1e3);if(k<1&&!fim)requestAnimationFrame(up)};requestAnimationFrame(up)}}
  function fecha(){if(fim)return;fim=true;cancelAnimationFrame(raf);tms.forEach(clearTimeout);ov.classList.add('sai');setTimeout(()=>ov.remove(),450)}
  ov.querySelector('.adeus-x').onclick=()=>{if(!cardOn){cardOn=true;mostraCard();parts.length=0;fases.forEach(f=>f.t-=99)}else fecha()};
  raf=requestAnimationFrame(quadro)}
