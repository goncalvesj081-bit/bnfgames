/* DIRETORIA · adeus: quando o presidente deixa o clube por um convite, a torcida se despede com um mosaico.
   adeusDados(G) junta o legado antes da troca; adeusShow(D) abre a tela por cima de tudo (fora do render). */

function adeusDados(G){const c=G.clubs[G.clube],T=trofeus(G),H=G.torcH||[],t0=H.length?H[0].t:0,ar=G.arena&&G.arena.f>=3?G.arena.nome:null;
  const d0=G.hist.length?G.hist[0].div:c.div,nome=(S.nome||'Presidente').trim(),ult=nome.split(/\s+/).pop();
  return {n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,pres:nome,ult,a0:G.hist.length?G.hist[0].ano:G.ano,a1:G.ano,temps:G.hist.length,T,t0,t1:G.torc||0,d0,d1:c.div,
    cx:Math.max(0,G.cx)+(G.apl?G.apl.v:0),dv:(G.divs||[]).reduce((a,d)=>a+Math.max(0,d.saldo),0),ar,id:(G.idolos||[]).slice(-3).map(x=>x.n),amb:Object.keys(G.amb||{}).length}}

const adeusLuz=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 0;const v=parseInt(m[1],16);return ((v>>16)*.299+((v>>8)&255)*.587+(v&255)*.114)/255};
const adeusRGB=h=>{const v=parseInt((h||'#000000').slice(1),16);return [v>>16,(v>>8)&255,v&255]};

/* fonte de pixel feita à mão: 5 de largura, 7 de corpo, 2 linhas para acento em cima e 1 para a cedilha */
const AF={A:'.###.#...##...#######...##...##...#',B:'####.#...##...#####.#...##...#####.',C:'.###.#...##....#....#....#...#.###.',D:'####.#...##...##...##...##...#####.',
  E:'######....#....####.#....#....#####',F:'######....#....####.#....#....#....',G:'.###.#...##....#.####...##...#.###.',H:'#...##...##...#######...##...##...#',
  I:'.###...#....#....#....#....#...###.',J:'..###...#....#....#....#.#..#..##..',K:'#...##..#.#.#..##...#.#..#..#.#...#',L:'#....#....#....#....#....#....#####',
  M:'#...###.###.#.##.#.##...##...##...#',N:'#...##...###..##.#.##..###...##...#',O:'.###.#...##...##...##...##...#.###.',P:'####.#...##...#####.#....#....#....',
  Q:'.###.#...##...##...##.#.##..#..##.#',R:'####.#...##...#####.#.#..#..#.#...#',S:'.#####....#.....###.....#....#####.',T:'#####..#....#....#....#....#....#..',
  U:'#...##...##...##...##...##...#.###.',V:'#...##...##...##...##...#.#.#...#..',W:'#...##...##...##.#.##.#.##.#.#.#.#.',X:'#...##...#.#.#...#...#.#.#...##...#',
  Y:'#...##...#.#.#...#....#....#....#..',Z:'#####....#...#...#...#...#....#####',
  0:'.###.#...##..###.#.###..##...#.###.',1:'..#...##....#....#....#....#...###.',2:'.###.#...#....#...#...#...#...#####',3:'####.....#....#.###.....#....#####.',
  4:'...#...##..#.#.#..#.#####...#....#.',5:'######....####.....#....##...#.###.',6:'.###.#....#....####.#...##...#.###.',7:'#####....#...#...#...#....#....#...',
  8:'.###.#...##...#.###.#...##...#.###.',9:'.###.#...##...#.####....#....#.###.',
  '-':'...............#####...............',',':'.........................#...#.....','.':'...............................#...',
  '!':'..#....#....#....#....#.........#..','★':'..#....#..#####.###..#.#.#...#.....','♥':'......#.#.##########.###...#.......',"'":'..#....#...........................'};
const AACC={'´':['...#.','..#..'],'~':['.#..#','#.##.'],'^':['..#..','.#.#.'],'¨':['.#.#.','.....']};
const ABASE={'Á':['A','´'],'Ã':['A','~'],'Â':['A','^'],'À':['A','´'],'É':['E','´'],'Ê':['E','^'],'Í':['I','´'],'Ó':['O','´'],'Ô':['O','^'],'Õ':['O','~'],'Ú':['U','´'],'Ü':['U','¨'],'Ç':['C',',']};
function adeusGlifo(ch){if(ch==='–'||ch==='—')ch='-';let b=ch,ac=null;if(ABASE[ch]){b=ABASE[ch][0];ac=ABASE[ch][1]}else if(!AF[ch]){const n=ch.normalize('NFD')[0];if(AF[n])b=n;else return null}
  const rows=[];for(let r=0;r<10;r++)rows.push('.....');if(ac&&AACC[ac])rows[0]=AACC[ac][0],rows[1]=AACC[ac][1];
  const g=AF[b];for(let r=0;r<7;r++)rows[2+r]=g.slice(r*5,r*5+5);if(ac===',')rows[9]='..##.';return rows}
/* texto → lista de pixels acesos, em escala k (cada ponto vira k×k) */
function adeusPx(txt,k){k=k||1;const on=[];let x=0;for(const ch of txt.toUpperCase()){if(ch===' '){x+=3*k;continue}const g=adeusGlifo(ch);if(!g){x+=3*k;continue}
    g.forEach((ln,r)=>[...ln].forEach((c,i)=>{if(c==='#')for(let a=0;a<k;a++)for(let b=0;b<k;b++)on.push([x+i*k+a,r*k+b])}));x+=6*k}
  return {w:Math.max(0,x-k),h:10*k,on}}
const adeusEsc=(txt,maxW,maxH)=>{const n=adeusPx(txt,1);let k=1;while(n.w*(k+1)+k<=maxW&&10*(k+1)<=maxH)k++;return n.w<=maxW?k:0};

function adeusShow(D,novo){
  const ov=document.createElement('div');ov.className='adeus';
  ov.innerHTML=`<canvas></canvas><button class="adeus-x" type="button">Pular</button><div class="adeus-card"></div>`;
  document.body.appendChild(ov);const cv=ov.querySelector('canvas'),ctx=cv.getContext('2d'),card=ov.querySelector('.adeus-card');
  /* pixel art: desenha em resolução baixa (pc) e amplia em escala inteira, sem suavizar */
  const dpr=Math.min(3,window.devicePixelRatio||1),W=ov.clientWidth,Hh=ov.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);cv.style.width=W+'px';cv.style.height=Hh+'px';
  const sc=Math.max(2,Math.round(cv.width/(W>700?300:216))),VW=Math.ceil(cv.width/sc),VH=Math.ceil(cv.height/sc);
  const pc=document.createElement('canvas');pc.width=VW;pc.height=VH;const g=pc.getContext('2d');
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const seed=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
  const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const tom=(h,f)=>hex(adeusRGB(h).map(v=>v*f));
  /* cores do clube */
  const c1=D.c1||'#0B6E4F';let c2=D.c2&&D.c2.toLowerCase()!==c1.toLowerCase()?D.c2:(adeusLuz(c1)>.6?'#111111':'#FFFFFF');
  const contra=(a,b)=>Math.abs(adeusLuz(a)-adeusLuz(b));const tx1=contra(c1,c2)>.3?c2:(adeusLuz(c1)>.55?'#111111':'#FFFFFF');
  /* geometria */
  const CS=2,sy=Math.round(VH*.12),cols=Math.floor((VW-6)/CS),rows=Math.floor(VH*.46/CS),gx=Math.floor((VW-cols*CS)/2),gy=sy+5,sb=gy+rows*CS,ledY=sb+3,ledH=14,fy=ledY+ledH+2;
  /* mosaicos montados à mão com a fonte de pixel: nada de letra borrada */
  function grade(fundo){const m=new Array(cols*rows).fill(fundo);return m}
  function texto(m,txt,cor,cy,maxH){const k=adeusEsc(txt,cols-6,maxH);if(!k)return;const P=adeusPx(txt,k),x0=Math.floor((cols-P.w)/2),y0=Math.round(cy-P.h/2);
    P.on.forEach(([x,y])=>{const X=x0+x,Y=y0+y;if(X>=0&&X<cols&&Y>=0&&Y<rows)m[Y*cols+X]=cor})}
  function faixas(m,cor){for(let x=0;x<cols;x++)for(const y of [0,1,rows-2,rows-1])m[y*cols+x]=cor}
  function escudo(m,cx,cy,hs,fill,borda){const ws=Math.round(hs*.74);for(let y=0;y<hs;y++){const q=(y-hs*.5)/(hs*.5),f=y<hs*.5?1:Math.sqrt(Math.max(0,1-q*q*.92))*(1-q*.25),half=Math.max(0,Math.round(ws/2*f));
      for(let x=-half;x<=half;x++){const X=cx+x,Y=cy-Math.round(hs/2)+y;if(X<0||X>=cols||Y<0||Y>=rows)continue;const edge=y<2||Math.abs(x)>=half-1||y>=hs-2;m[Y*cols+X]=edge?borda:fill}}}
  function coracao(m,cx,cy,k,cor){const HT=['.##.##.','#######','#######','.#####.','..###..','...#...'];HT.forEach((ln,j)=>[...ln].forEach((ch,i)=>{if(ch==='#')for(let a=0;a<k;a++)for(let b=0;b<k;b++){const X=cx+(i-3)*k+a,Y=cy+(j-3)*k+b;if(X>=0&&X<cols&&Y>=0&&Y<rows)m[Y*cols+X]=cor}}))}
  const tot=D.T.length,ult=(D.ult||'').toUpperCase(),sg=(D.sg||D.n.slice(0,3)).toUpperCase();
  const M=[];
  {const m=grade(c1);faixas(m,tx1);texto(m,'OBRIGADO',tx1,rows*.32,rows*.3);texto(m,ult,tx1,rows*.68,rows*.3);M.push(m)}
  {const bgm=tx1,fg=c1,m=grade(bgm);faixas(m,fg);texto(m,tot?`${tot} ${tot===1?'TAÇA':'TAÇAS'}`:`${D.temps} ANOS`,fg,rows*.32,rows*.3);texto(m,`${D.a0}-${D.a1}`,fg,rows*.68,rows*.24);M.push(m)}
  {const m=grade(c1);faixas(m,tx1);const hs=Math.round(rows*.78);escudo(m,Math.floor(cols/2),Math.floor(rows/2),hs,tx1,tx1===c2?c1:c2);
    const k=adeusEsc(sg,Math.round(hs*.62),hs*.4);if(k){const P=adeusPx(sg,k),x0=Math.floor((cols-P.w)/2),y0=Math.round(rows/2-hs*.12-P.h/2);P.on.forEach(([x,y])=>{const X=x0+x,Y=y0+y;if(X>=0&&X<cols&&Y>=0&&Y<rows)m[Y*cols+X]=c1})}
    const hk=Math.max(1,Math.floor(cols/52)),ws2=Math.round(hs*.74/2),hx=Math.max(4*hk,Math.round((cols/2-ws2)/2));if(cols/2-ws2>8*hk){coracao(m,hx,Math.round(rows*.5),hk,tx1);coracao(m,cols-1-hx,Math.round(rows*.5),hk,tx1)}M.push(m)}
  /* sombreado de degrau: linhas alternadas um pouco mais escuras, como fileiras da arquibancada */
  const somb={};const S=c=>somb[c]||(somb[c]=tom(c,adeusLuz(c)>.8?.96:.9));
  /* torcida antes do mosaico */
  const SK=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac'],CAM=[c1,c1,c2,'#d8d8d8','#2c3a57',c1,c2,'#1d1d1d'];
  const pess=[];for(let i=0;i<cols*rows;i++)pess.push({s:SK[Math.floor(seed(i,1)*SK.length)],c:CAM[Math.floor(seed(i,2)*CAM.length)]});
  const fases=[{t:1.9,m:0},{t:6.6,m:1},{t:11.2,m:2}],FLIP=.28,ONDA=1.3;
  function estado(i,t){const c=i%cols,r=Math.floor(i/cols),at=c/cols*ONDA+(r/rows)*.25;let m=-1,pm=-1,tf=-1;for(const f of fases){const ti=f.t+at;if(t>=ti){pm=m;m=f.m;tf=ti}}return {m,pm,k:tf<0?1:(t-tf)/FLIP}}
  /* placar de LED com a fonte de pixel */
  const ledT=adeusPx(`   ★ OBRIGADO, ${(D.pres||'').toUpperCase()} ★ ${D.n.toUpperCase()} ${D.a0}-${D.a1} ★ ${tot} ${tot===1?'TAÇA':'TAÇAS'} ★ `,1);
  const EST=[];for(let k=0;k<40;k++)EST.push([Math.floor(seed(k,7)*VW),Math.floor(seed(k,8)*(sy-3)),seed(k,9)]);
  /* gramado com perspectiva: faixas mais altas perto da câmera */
  const NF=9,faixY=[];for(let i=0;i<=NF;i++)faixY.push(Math.round(fy+(VH-fy)*Math.pow(i/NF,1.45)));
  const parts=[];let fim=false,cardOn=false,raf;const T0=performance.now();let last=T0;
  const yPres=Math.round(fy+(VH-fy)*.36),xAlvo=Math.round(VW/2-7);
  /* sprites (escala 2) */
  function boneco(xb,yb,t,tipo,ac){const Z=2,P=(a,b,w,h,c)=>R(xb+a*Z,yb+b*Z,w*Z,h*Z,c);
    P(0,11,7,1,'rgba(0,0,0,.28)');
    if(tipo==='pres'){P(1,0,3,1,'#2b1d0e');P(1,1,3,2,'#f1c27d');P(0,3,5,4,'#1c2333');P(2,3,1,2,'#ffffff');P(2,4,1,1,c1);P(1,7,1,3,'#1c2333');P(3,7,1,3,'#1c2333');P(0,10,2,1,'#0d0d0d');P(3,10,2,1,'#0d0d0d');
      if(ac===1){P(5,1,1,3,'#1c2333');P(5,0,1,1,'#f1c27d')}else if(ac===2){P(5,2,1,2,'#1c2333');P(6,1,1,1,'#f1c27d')}}
    else{const pe=tipo.p;P(1,0,3,1,tipo.cab);P(1,1,3,2,tipo.s);P(0,3,5,3,c1);P(2,3,1,1,c2);P(0,6,5,1,c2);P(1,7,1,2,tom(c1,.85));P(3,7,1,2,tom(c1,.85));P(1,9,1,1,'#f5f5f5');P(3,9,1,1,'#f5f5f5');P(0,10,2,1,'#0d0d0d');P(3,10,2,1,'#0d0d0d');
      if(ac){P(-1,2,1,2,tipo.s);P(5,2,1,2,tipo.s)}else{P(-1,4,1,2,tipo.s);P(5,4,1,2,tipo.s)}}}
  const corr=[];for(let k=0;k<5;k++)for(const lado of [-1,1])corr.push({x:8+k*Math.round((xAlvo-30)/5),y:yPres+lado*16,s:SK[k%5],cab:seed(k,lado+3)<.5?'#2b1d0e':'#111111'});
  function quadro(now){const t=(now-T0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    /* céu */
    const CE=['#04060d','#070b17','#0a1020','#0e152b'];const fb=Math.ceil(sy/CE.length);CE.forEach((c,k)=>R(0,k*fb,VW,fb,c));
    EST.forEach(([x,y,z])=>{if(Math.sin(t*1.5+z*30)>-.5)R(x,y,1,1,z>.75?'#e8eefc':'#5d6f95')});
    {const mx=Math.round(VW*.18),my=Math.max(2,Math.round(sy*.25));R(mx+1,my,4,6,'#ece8d4');R(mx,my+1,6,4,'#ece8d4');R(mx+2,my+1,1,1,'#cfc9ad');R(mx+3,my+3,1,1,'#cfc9ad')}
    /* cobertura com refletores ao longo da borda */
    const ac=Math.min(1,t/1.0);R(0,sy,VW,4,'#232a37');R(0,sy+4,VW,1,'#11151d');for(let x=1;x<VW;x+=8)R(x,sy,1,4,'#323b4d');
    for(let x=10;x<VW-6;x+=Math.max(26,Math.round(VW/7))){g.fillStyle=`rgba(255,246,205,${.05*ac})`;g.beginPath();g.moveTo(x-1,sy+4);g.lineTo(x+5,sy+4);g.lineTo(x+22,fy+20);g.lineTo(x-18,fy+20);g.fill();
      R(x-1,sy-2,7,3,'#3a4252');for(let a=0;a<3;a++)R(x+a*2,sy-1,1,1,ac>.4?'#fffbe2':'#4a4a4a');g.fillStyle=`rgba(255,246,205,${.18*ac})`;g.fillRect(x-3,sy-4,11,7)}
    /* arquibancada */
    R(0,gy-1,VW,rows*CS+2,'#151a22');
    for(let i=0;i<cols*rows;i++){const c=i%cols,r=Math.floor(i/cols),x=gx+c*CS,y=gy+r*CS,{m,pm,k}=estado(i,t);
      if(m<0){const P=pess[i],pul=Math.sin(t*7+seed(i,5)*9)>.9?1:0;R(x,y,1,1,P.s);R(x+1,y,1,1,P.c);R(x,y+1,2,1-0,r%2?S(P.c):P.c);if(pul)R(x,y,1,1,'#ffffff');continue}
      let cor=k<.5&&pm>=0?M[pm][i]:M[m][i];if(r%2)cor=S(cor);
      if(k<1){R(x,y+(k<.5?0:1),2,1,k<.5?tom(cor,1.15):cor);continue}
      R(x,y,2,2,cor)}
    /* flashes das câmeras, raros, só na torcida antes e entre os mosaicos */
    for(let q=0;q<2;q++){const i=Math.floor(seed(Math.floor(t*9),q+20)*cols*rows),{k}=estado(i,t);if(k>=1&&seed(Math.floor(t*9),q+30)<.5){R(gx+(i%cols)*CS,gy+Math.floor(i/cols)*CS,2,2,'#ffffff')}}
    /* mureta e placar de LED */
    R(0,sb,VW,3,'#2b3241');R(0,ledY,VW,ledH,'#090909');for(let x=0;x<VW;x+=2)for(let y=ledY+2;y<ledY+ledH-1;y+=2)R(x,y,1,1,'#24190a');
    const off=Math.floor(t*20)%ledT.w;ledT.on.forEach(([a,b])=>{for(const rep of [0,ledT.w,2*ledT.w]){const x=a-off+rep;if(x>=0&&x<VW)R(x,ledY+2+b,1,1,'#ffc23a')}});
    R(0,ledY+ledH,VW,2,'#1a1f29');
    /* gramado */
    for(let i=0;i<NF;i++)R(0,faixY[i],VW,faixY[i+1]-faixY[i],i%2?'#2e8b3b':'#277c33');
    R(0,fy+3,VW,1,'#e6efe6');R(Math.floor(VW/2),fy+3,1,VH-fy,'#e6efe6');
    {const cx=VW/2,cy=fy+(VH-fy)*.62,rx=VW*.2,ry=(VH-fy)*.2;let lx=null,ly=null;for(let a=0;a<=360;a+=.5){const an=a*Math.PI/180,X=Math.round(cx+Math.cos(an)*rx),Y=Math.round(cy+Math.sin(an)*ry);if(X!==lx||Y!==ly)R(X,Y,1,1,'#e6efe6');lx=X;ly=Y}R(cx-1,cy,3,1,'#e6efe6')}
    /* corredor de jogadores e o presidente */
    const xp=Math.min(xAlvo,-14+Math.max(0,t-2.6)*17),chegou=xp>=xAlvo,f=Math.floor(t*6)%2;
    corr.filter(p=>p.y<yPres).forEach((p,k)=>boneco(p.x,p.y-22,t,p,(Math.floor(t*5)+k)%2));
    boneco(xp,yPres-22,t,'pres',chegou?(f?1:2):0);
    corr.filter(p=>p.y>yPres).forEach((p,k)=>boneco(p.x,p.y-22,t,p,(Math.floor(t*5)+k+1)%2));
    /* efeitos: sinalizadores na mureta, fogos e papel picado só no céu e no gramado */
    if(t>fases[0].t+ONDA&&Math.random()<.08){const x=Math.random()<.5?Math.random()*VW*.2:VW-Math.random()*VW*.2;parts.push({tp:'fogo',x,y:sb+1,v:1});for(let k=0;k<6;k++)parts.push({tp:'fumo',x:x+(Math.random()-.5)*3,y:sb,vx:(Math.random()-.5)*3,vy:-4-Math.random()*5,v:1})}
    if(t>fases[0].t+ONDA&&Math.random()<.04){const x=VW*(.15+Math.random()*.7),y=sy*(.3+Math.random()*.4),cc=[c1,c2==='#FFFFFF'?'#ffffff':c2,'#ffd34d'][Math.floor(Math.random()*3)];for(let k=0;k<34;k++){const a=k/34*Math.PI*2,sp=12+Math.random()*8;parts.push({tp:'fg',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,v:1,c:cc})}}
    if(t>fases[1].t&&Math.random()<.35)parts.push({tp:'pp',x:Math.random()*VW,y:fy,vx:(Math.random()-.5)*5,vy:6+Math.random()*8,v:1,c:[c1,'#ffffff','#ffd34d'][Math.floor(Math.random()*3)]});
    for(const p of parts){if(p.tp==='fogo')p.v-=dt*.8;else{p.x+=(p.vx||0)*dt;p.y+=p.vy*dt;if(p.tp==='fg'){p.vy+=7*dt;p.v-=dt*.9}else if(p.tp==='fumo')p.v-=dt*.5;else p.v-=dt*.25}}
    for(let k=parts.length-1;k>=0;k--){const p=parts[k];if(p.v<=0||p.y>VH||(p.tp==='fg'&&p.y>sy+3))parts.splice(k,1)}
    parts.forEach(p=>{if(p.tp==='fumo'&&p.y>sb-10)R(p.x,p.y,1,1,`rgba(190,190,200,${p.v*.35})`);else if(p.tp==='fogo'){R(p.x-1,p.y-2,2,2,Math.random()<.5?'#ff4d1a':'#ffd34d');R(p.x-2,p.y-4,4,2,`rgba(255,80,30,${.3*p.v})`)}
      else if(p.tp==='fg'){g.globalAlpha=Math.max(0,p.v);R(p.x,p.y,p.v>.6?2:1,p.v>.6?2:1,p.c);g.globalAlpha=1}else if(p.tp==='pp')R(p.x,p.y,1,1,p.c)});
    ctx.imageSmoothingEnabled=false;ctx.drawImage(pc,0,0,VW*sc,VH*sc);
    if(t>fases[2].t+ONDA+1.2&&!cardOn){cardOn=true;mostraCard()}
    if(!fim)raf=requestAnimationFrame(quadro)}
  const sons=[[0,'apito'],[fases[0].t+.7,'gol'],[fases[1].t+.7,'gol'],[fases[2].t+.7,'gol']];const tms=sons.map(([s,k])=>setTimeout(()=>snd(k),s*1000));
  function mostraCard(){const lin=[];
    lin.push(`<div class="adeus-t">${esc(D.pres)}</div><div class="adeus-s">${esc(D.n)} · ${D.a0}–${D.a1} · ${D.temps} temporada${D.temps===1?'':'s'}</div>`);
    if(D.d0!==D.d1)lin.push(`<div class="adeus-l"><span>Do começo ao fim</span><b>${DIVS[D.d0].n} → ${DIVS[D.d1].n}</b></div>`);
    if(D.T.length){const cont={};D.T.forEach(x=>cont[x.n]=(cont[x.n]||0)+1);lin.push(`<div class="adeus-l"><span>Taças</span><b>${Object.entries(cont).map(([n,q])=>(q>1?q+'× ':'')+esc(n)).join(' · ')}</b></div>`)}
    if(D.t1)lin.push(`<div class="adeus-l"><span>Torcida</span><b><i data-de="${D.t0}" data-ate="${D.t1}">${torcC(D.t0)}</i>${D.t0&&D.t1>D.t0?` <small>(+${Math.round((D.t1/D.t0-1)*100)}%)</small>`:''}</b></div>`);
    if(D.ar)lin.push(`<div class="adeus-l"><span>Estádio</span><b>${esc(D.ar)}</b></div>`);
    if(D.id.length)lin.push(`<div class="adeus-l"><span>Ídolos</span><b>${D.id.map(esc).join(', ')}</b></div>`);
    lin.push(`<div class="adeus-l"><span>Deixou no clube</span><b>${mi(D.cx)} e dívida ${D.dv?mi(D.dv):'zero'}</b></div>`);
    lin.push(`<button class="adeus-go" type="button">Seguir para o ${esc(novo)} ▸</button>`);
    card.style.setProperty('--ac',c1);card.style.maxHeight=Math.max(220,Hh-(fy*sc/dpr)-34)+'px';
    card.innerHTML=lin.map((h,i)=>`<div class="adeus-in" style="animation-delay:${i*.45}s">${h}</div>`).join('');card.classList.add('on');
    card.querySelector('.adeus-go').onclick=fecha;
    const el=card.querySelector('i[data-ate]');if(el){const a=+el.dataset.de,b=+el.dataset.ate,t0=performance.now()+700;const up=n=>{const k=Math.max(0,Math.min(1,(n-t0)/1600));el.textContent=torcC(Math.round((a+(b-a)*(1-Math.pow(1-k,3)))/1e3)*1e3);if(k<1&&!fim)requestAnimationFrame(up)};requestAnimationFrame(up)}}
  function fecha(){if(fim)return;fim=true;cancelAnimationFrame(raf);tms.forEach(clearTimeout);ov.classList.add('sai');setTimeout(()=>ov.remove(),450)}
  ov.querySelector('.adeus-x').onclick=()=>{if(!cardOn){cardOn=true;mostraCard();parts.length=0;fases.forEach(f=>f.t-=99)}else fecha()};
  raf=requestAnimationFrame(quadro)}

/* rever a despedida de um clube antigo (Carreira do presidente, aba Clube) */
function adeusRever(i){const x=(S.carr||[])[+i];if(!x)return;let D=x.ad;
  if(!D){const c=x.id!=null?S.g.clubs[x.id]:S.g.clubs.find(k=>k.n===x.n),L=c&&c.leg,nome=(S.nome||'Presidente').trim();
    D={n:x.n,sg:x.sg,c1:x.c1,c2:x.c2,pres:nome,ult:nome.split(/\s+/).pop(),a0:x.a0,a1:x.a1,temps:x.temps,T:(x.tit||[]).map(t=>({n:t.replace(/ \d{4}$/,''),ano:+(t.match(/\d{4}$/)||[0])[0]})),
      t0:0,t1:L&&L.torc||0,d0:c?c.div:'A',d1:c?c.div:'A',cx:L?L.cx:0,dv:0,ar:L&&L.arena?L.arena.nome:null,id:[]}}
  adeusShow(D,meu().n)}
