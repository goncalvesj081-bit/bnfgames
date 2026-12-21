/* Diretoria · aba Análise: gráficos em SVG, sem biblioteca.
   Cores categóricas em ordem fixa (paleta validada para fundo branco); texto sempre em tinta de texto.
   Cada gráfico tem tooltip ao passar o dedo/mouse e a tabela com os números. */
const CC=['#257de0','#f47230','#00b894','#f2a600'],CREF='#5E6B63';
/* largura em pixels de tela: o texto do gráfico fica sempre do mesmo tamanho */
const gW=()=>Math.max(320,Math.min(980,(window.innerWidth||1000)-((window.innerWidth||1000)>900?300:44))),estreito=()=>gW()<560;
const GM={l:52,t:14,b:28};const gR=()=>estreito()?64:140;
function niceT(lo,hi,n){if(lo===hi){lo-=1;hi+=1}const sp=(hi-lo)/n,m=Math.pow(10,Math.floor(Math.log10(sp))),st=[1,2,2.5,5,10].map(k=>k*m).find(k=>k>=sp);const a=Math.floor(lo/st)*st,b=Math.ceil(hi/st)*st,t=[];for(let v=a;v<=b+st/2;v+=st)t.push(Math.round(v*1e6)/1e6);return t}
const miC=v=>{const a=Math.abs(v),sg=v<0?'−':'';return a>=1e6?sg+(a/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':a>=1e3?sg+Math.round(a/1e3)+' mil':sg+Math.round(a)};
const ea=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
/* rótulo da semana para tooltip e tabela */
const semL=p=>`${p.y} · sem. ${p.s}${p.agora?' (agora)':''}`;
/* afasta rótulos diretos que se encostam */
function afasta(ys,min,lo,hi){const o=ys.map((y,i)=>({y,i})).sort((a,b)=>a.y-b.y);for(let k=1;k<o.length;k++)if(o[k].y-o[k-1].y<min)o[k].y=o[k-1].y+min;const over=o.length?o[o.length-1].y-hi:0;if(over>0)o.forEach(x=>x.y-=over);for(let k=0;k<o.length;k++)if(o[k].y<lo)o[k].y=lo;const r=[];o.forEach(x=>r[x.i]=x.y);return r}
const legenda=ss=>ss.length<2?'':`<div class="lgd">${ss.map(s=>`<span><i class="${s.ref?'ref':''}" style="${s.ref?'border-color':'background'}:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`;
function tabView(cols,rows){return `<details class="tv"><summary>Ver os números</summary><div class="tvw"><table class="tb"><tr>${cols.map((c,i)=>`<th class="${i?'n':''}">${esc(c)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((v,i)=>`<td class="${i?'n':''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div></details>`}

/* linhas: pts = fotos semanais; ss = [{n,c,v:p=>número,f:formato,ref}] */
function grLinha(pts,ss,o){o=o||{};const H=o.h||220,W=gW(),pl=GM.l,pr=W-gR(),pt=GM.t,pb=H-GM.b,n=pts.length;
  let vals=[];ss.forEach(s=>pts.forEach(p=>{const v=s.v(p);if(v!=null&&isFinite(v))vals.push(v)}));
  let lo=o.min!=null?o.min:Math.min(...vals),hi=o.max!=null?o.max:Math.max(...vals);if(o.zero){lo=Math.min(lo,0);hi=Math.max(hi,0)}
  const tk=o.ticks||niceT(lo,hi,4);lo=Math.min(lo,tk[0]);hi=Math.max(hi,tk[tk.length-1]);
  const X=i=>n<2?(pl+pr)/2:pl+(pr-pl)*i/(n-1),Y=v=>o.inv?pt+(pb-pt)*(v-lo)/(hi-lo||1):pb-(pb-pt)*(v-lo)/(hi-lo||1),fy=o.fy||(v=>v);
  let g='';tk.forEach(v=>{const y=Y(v);g+=`<line x1="${pl}" x2="${pr}" y1="${y}" y2="${y}" class="${v===0&&!o.inv&&lo<0?'z':'gl'}"/><text x="${pl-8}" y="${y+4}" class="ax" text-anchor="end">${esc(fy(v))}</text>`});
  /* começo de cada temporada no eixo X */
  pts.forEach((p,i)=>{if(i===0||pts[i-1].y!==p.y){const x=X(i);if(i>0)g+=`<line x1="${x}" x2="${x}" y1="${pt}" y2="${pb}" class="gl"/>`;g+=`<text x="${x+(i?3:0)}" y="${H-8}" class="ax">${p.y}${o.div?' · '+p.d:''}</text>`}});
  let lines='',ends=[];ss.forEach((s,si)=>{let d='',on=false;pts.forEach((p,i)=>{const v=s.v(p);if(v==null||!isFinite(v)){on=false;return}d+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);on=true});
    lines+=`<path d="${d}" class="ln${s.ref?' rf':''}" style="stroke:${s.c}"/>`;const lv=s.v(pts[n-1]);if(lv!=null)ends.push({si,y:Y(lv),v:lv})});
  const ly=afasta(ends.map(e=>e.y),14,pt+4,pb);let lab='';ends.forEach((e,k)=>{const s=ss[e.si];lab+=`<circle cx="${X(n-1)}" cy="${e.y}" r="4" class="dot" style="fill:${s.c}"/><text x="${pr+10}" y="${ly[k]+4}" class="dl"><tspan class="b">${esc((estreito()&&s.fs?s.fs:s.f)(e.v))}</tspan> ${esc(o.lab===false||estreito()?'':s.n)}</text>`});
  /* camada de toque: uma faixa por semana, o maior alvo possível */
  const cw=(pr-pl)/Math.max(1,n-1);let hit='';pts.forEach((p,i)=>{const tip=[(o.tit?o.tit(p):semL(p))].concat(ss.map(s=>{const v=s.v(p);return (v==null?'—':s.f(v))+'\t'+s.n+'\t'+s.c})).join('\n');
    hit+=`<rect class="hit" x="${Math.max(pl-4,X(i)-cw/2)}" y="${pt}" width="${Math.max(cw,6)}" height="${pb-pt}" data-x="${X(i)}" data-tip="${ea(tip)}"/>`});
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ea(o.aria||'')}">${g}${lines}${lab}<line class="xh" x1="0" x2="0" y1="${pt}" y2="${pb}" style="display:none"/>${hit}</svg>`}

/* barras agrupadas (verticais): cats = [{l,vals:[]}] */
function grBarras(cats,ss,o){o=o||{};const H=o.h||220,W=gW(),pl=GM.l,pr=W-16,pt=GM.t,pb=H-GM.b,n=cats.length;
  const all=[0];cats.forEach(c=>c.vals.forEach(v=>all.push(v)));const tk=niceT(Math.min(...all),Math.max(...all),4),hi=tk[tk.length-1],lo=tk[0],fy=o.fy||miC,ft=o.ft||mi;
  const Y=v=>pb-(pb-pt)*(v-lo)/((hi-lo)||1),bw=(pr-pl)/n,k=ss.length,gap=2,inner=Math.min(26,(bw*.72-gap*(k-1))/k),grp=inner*k+gap*(k-1);
  let g='';tk.forEach(v=>{const y=Y(v);g+=`<line x1="${pl}" x2="${pr}" y1="${y}" y2="${y}" class="${v===0?'z':'gl'}"/><text x="${pl-8}" y="${y+4}" class="ax" text-anchor="end">${esc(fy(v))}</text>`});
  const bar=(x,y0,y1,w,c)=>{if(y1>y0){const h=y1-y0;if(h<=0)return '';const r=Math.min(4,w/2,h);return `<path d="M${x} ${y0}V${y1-r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1-r}V${y0}Z" style="fill:${c}"/>`}const h=y0-y1;if(h<=0)return '';const r=Math.min(4,w/2,h);return `<path d="M${x} ${y0}V${y1+r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1+r}V${y0}Z" style="fill:${c}"/>`};
  let bars='',hit='';cats.forEach((c,i)=>{const x0=pl+bw*i+(bw-grp)/2;c.vals.forEach((v,j)=>{bars+=bar(x0+j*(inner+gap),Y(0),Y(v),inner,ss[j].c)});
    g+=`<text x="${pl+bw*i+bw/2}" y="${H-8}" class="ax" text-anchor="middle">${esc(c.l)}</text>`;
    const tip=[c.t||c.l].concat(c.vals.map((v,j)=>ft(v)+'\t'+ss[j].n+'\t'+ss[j].c)).join('\n');hit+=`<rect class="hit bh" x="${pl+bw*i}" y="${pt}" width="${bw}" height="${pb-pt}" data-tip="${ea(tip)}"/>`});
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ea(o.aria||'')}">${g}${bars}${hit}</svg>`}

/* barras horizontais, uma série, com uma linha de referência */
function grHoriz(rows,ref,o){o=o||{};const W=gW(),rh=30,pl=46,pr=W-(estreito()?96:150),pt=26,H=pt+rows.length*rh+26;const lo=40,hi=Math.max(90,...rows.map(r=>r.v));
  const X=v=>pl+(pr-pl)*(Math.max(lo,v)-lo)/(hi-lo);let s='';
  niceT(lo,hi,5).filter(v=>v>=lo&&v<=hi).forEach(v=>{s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H-26}" class="gl"/><text x="${X(v)}" y="${H-8}" class="ax" text-anchor="middle">${v}</text>`});
  rows.forEach((r,i)=>{const y=pt+i*rh+6,h=rh-12,x1=X(r.v),w=Math.max(0,x1-pl),rr=Math.min(4,w/2);
    s+=`<text x="${pl-10}" y="${y+h/2+4}" class="ax b" text-anchor="end">${esc(r.l)}</text>`;
    if(w>0)s+=`<path d="M${pl} ${y}H${x1-rr}Q${x1} ${y} ${x1} ${y+rr}V${y+h-rr}Q${x1} ${y+h} ${x1-rr} ${y+h}H${pl}Z" style="fill:${CC[0]}"/>`;
    s+=`<text x="${Math.max(x1,pl)+6}" y="${y+h/2+4}" class="dl"><tspan class="b">${r.v||'—'}</tspan> ${esc(r.sub||'')}</text>`;
    s+=`<rect class="hit bh" x="0" y="${y-6}" width="${W}" height="${rh}" data-tip="${ea([r.l].concat(r.tip).join('\n'))}"/>`});
  if(ref!=null){const x=X(ref);s+=`<line x1="${x}" x2="${x}" y1="${pt-6}" y2="${H-26}" class="rfl"/><text x="${x}" y="${pt-10}" class="ax" text-anchor="middle">nível da série ${ref}</text>`}
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ea(o.aria||'')}">${s}</svg>`}

const posOrd=['GOL','ZAG','LAT','VOL','MEI','ATA'],posN={GOL:'Goleiros',ZAG:'Zagueiros',LAT:'Laterais',VOL:'Volantes',MEI:'Meias',ATA:'Atacantes'};
function mesesSerie(pts){const m=[];pts.forEach(p=>{const k=p.y+'-'+Math.ceil(p.s/4);let x=m[m.length-1];if(!x||x.k!==k){x={k,y:p.y,m:Math.ceil(p.s/4),r:0,g:0};m.push(x)}x.r+=p.r||0;x.g+=p.g||0});return m}
function kpi(l,v,sub){return `<div class="kpi"><span>${l}</span><b>${v}</b><i>${sub||''}</i></div>`}

/* evolução das crias da base: um painel por jogador, todos na mesma escala */
function grBase(js,nv){const G=S.g,W0=gW()-20,cols=Math.max(1,Math.min(4,Math.floor(W0/250))),W=Math.floor((W0-(cols-1)*10)/cols),H=150,pl=34,pr=W-12,pt=10,pb=H-24;
  const anos=[];js.forEach(j=>(j.ev||[]).forEach(e=>anos.push(e[0])));const y0=Math.min(...anos,G.ano),y1=Math.max(...anos,G.ano,y0+3);
  const vs=[nv];js.forEach(j=>{(j.ev||[]).forEach(e=>vs.push(e[1]));const f=potFaixa(j);if(f)vs.push(f[1])});
  const tk=niceT(Math.max(35,Math.min(...vs)-3),Math.min(95,Math.max(...vs)+2),4),lo=tk[0],hi=tk[tk.length-1];
  const X=y=>pl+(pr-pl)*(y-y0)/(y1-y0||1),Y=v=>pb-(pb-pt)*(v-lo)/(hi-lo||1);
  return `<div class="smg" style="grid-template-columns:repeat(${cols},1fr)">${js.map(j=>{const ev=j.ev||[[G.ano,j.ovr]],f=potFaixa(j),L=ev[ev.length-1];let g='';
    tk.forEach(v=>{g+=`<line x1="${pl}" x2="${pr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${pl-6}" y="${Y(v)+4}" class="ax" text-anchor="end">${v}</text>`});
    for(let y=y0;y<=y1;y++)if(y===y0||y===y1||(y1-y0<=6))g+=`<text x="${X(y)}" y="${H-6}" class="ax" text-anchor="${y===y0?'start':y===y1?'end':'middle'}">${String(y).slice(2)==='00'?y:"'"+String(y).slice(2)}</text>`;
    if(f)g+=`<rect x="${X(L[0])}" y="${Y(f[1])}" width="${Math.max(0,pr-X(L[0]))}" height="${Math.max(2,Y(f[0])-Y(f[1]))}" class="band"/><text x="${pr}" y="${Y(f[1])-4}" class="ax" text-anchor="end">teto provável ${f[0]===f[1]?f[0]:f[0]+'–'+f[1]}</text>`;
    g+=`<line x1="${pl}" x2="${pr}" y1="${Y(nv)}" y2="${Y(nv)}" class="ln rf" style="stroke:${CREF};stroke-width:1.5"/>`;
    g+=`<path d="${ev.map((e,i)=>(i?'L':'M')+X(e[0]).toFixed(1)+' '+Y(e[1]).toFixed(1)).join('')}" class="ln" style="stroke:${CC[0]}"/>`;
    ev.forEach((e,i)=>{const prev=i?ev[i-1][1]:null;g+=`<circle cx="${X(e[0])}" cy="${Y(e[1])}" r="${i===ev.length-1?5:4}" class="dot" style="fill:${CC[0]}"/><circle cx="${X(e[0])}" cy="${Y(e[1])}" r="14" class="hit bh" data-tip="${ea([`${j.n} · ${e[0]}`,`${e[1]}\tforça\t${CC[0]}`].concat(prev!=null?[`${e[1]-prev>=0?'+':''}${e[1]-prev}\tna temporada`]:[]).concat(f&&i===ev.length-1?[`${f[0]}–${f[1]}\tteto provável`]:[]).join('\n'))}"/>`});
    const ganho=L[1]-ev[0][1];
    return `<div class="smc"><div class="smh"><b>${esc(j.n)}</b><span>${j.pos} · ${j.ida} anos · força <b>${j.ovr}</b>${ev.length>1?` · ${ganho>=0?'+':''}${ganho} desde ${ev[0][0]}`:''}</span></div><svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ea('Evolução de '+j.n)}">${g}</svg></div>`}).join('')}</div>`}
function vAnalise(){const G=S.g,jan=UI.anJan||160,todos=(G.serie||[]).slice();
  /* a semana em curso entra como o ponto "agora", para a linha terminar no valor dos cartões */
  if(S.phase==='car'&&G.sem<=SEMT()){const L=todos[todos.length-1];if(!L||L.a!==G.abs)todos.push(Object.assign(serieFoto(),{agora:1}))}
  /* filtro por temporada: 38 = a atual, 76 = a atual e a anterior, 160 = tudo */
  const pts=jan===38?todos.filter(p=>p.y===G.ano):jan===76?todos.filter(p=>p.y>=G.ano-1):todos;
  const per=`<div class="seg">${[[38,'Temporada'],[76,'2 temporadas'],[160,'Tudo']].map(([k,l])=>`<button class="${(UI.anJan||160)===k?'on':''}" data-a="anJan" data-v="${k}">${l}</button>`).join('')}</div>`;
  let h=`<div class="ttl"><h1>Análise</h1>${per}</div>`;
  const s=situ(),A=todos.length>4?todos[todos.length-5]:null;
  const dlt=(a,b,f,inv)=>{if(a==null||b==null)return '';const d=a-b;if(!d)return 'igual a 4 semanas atrás';return `${d>0?'▲':'▼'} ${f(Math.abs(d))} em 4 semanas`};
  h+=`<div class="kpis">${kpi('Caixa',mi(G.cx),dlt(G.cx,A&&A.cx,mi))}${kpi('Dívida',mi(dividaT()),dlt(dividaT(),A&&A.dv,mi))}${kpi('Força do time',f1(forca()),'nível da série: '+f1(nivelDiv()))}${kpi('Posição',s.pos+'º de '+s.n,esc(meu().n)+' · '+DIVS[meu().div].n)}</div>`;
  if(pts.length<2)return h+`<div class="pn"><div class="empty">${todos.length>=2?'Esta temporada ainda está no começo. Escolha "2 temporadas" ou "Tudo" para ver as anteriores.':'Os gráficos aparecem depois das primeiras semanas. Jogue uma rodada e volte aqui.'}</div></div>`;
  const cht=(t,sub,body,leg,tab)=>`<div class="pn gpn"><h3>${t} <span>${sub}</span></h3>${leg||''}<div class="gw">${body}</div>${tab}</div>`;
  /* 1. caixa e dívida: mesma unidade, mesmo eixo */
  const s1=[{n:'Caixa',c:CC[0],v:p=>p.cx,f:mi,fs:miC},{n:'Dívida',c:CC[1],v:p=>p.dv,f:mi,fs:miC}];
  h+=cht('Caixa e dívida','em reais, toda semana',grLinha(pts,s1,{zero:1,fy:miC,aria:'Caixa e dívida por semana'}),legenda(s1),tabView(['Semana','Caixa','Dívida'],pts.map(p=>[semL(p),mi(p.cx),mi(p.dv)])));
  /* 2. receitas e despesas por mês */
  const ms=mesesSerie(pts).slice(-12),s2=[{n:'Receitas',c:CC[0]},{n:'Despesas',c:CC[1]}];
  h+=cht('Receitas e despesas','por mês (4 semanas)',grBarras(ms.map(m=>({l:`${m.m}/${String(m.y).slice(2)}`,t:`${m.y} · ${m.m}º mês`,vals:[m.r,m.g]})),s2,{aria:'Receitas e despesas por mês'}),legenda(s2),tabView(['Mês','Receitas','Despesas','Saldo'],ms.map(m=>[`${m.y} · ${m.m}º mês`,mi(m.r),mi(m.g),mi(m.r-m.g)])));
  /* 3. indicadores, 0 a 100 */
  const s3=[{n:'Conselho',c:CC[0],v:p=>p.con,f:v=>v},{n:'Torcida',c:CC[1],v:p=>p.tor,f:v=>v},{n:'Vestiário',c:CC[2],v:p=>p.ves,f:v=>v},{n:'Crédito',c:CC[3],v:p=>p.cre,f:v=>v}];
  h+=cht('Indicadores','de 0 a 100',grLinha(pts,s3,{min:0,max:100,ticks:[0,25,50,75,100],aria:'Indicadores por semana'}),legenda(s3),tabView(['Semana','Conselho','Torcida','Vestiário','Crédito'],pts.map(p=>[semL(p),p.con,p.tor,p.ves,p.cre])));
  /* 4. posição: 1º no alto */
  const mx=Math.max(...pts.map(p=>p.n||1)),s4=[{n:'Posição',c:CC[0],v:p=>p.p,f:v=>v+'º'}];
  h+=cht('Posição na tabela','1º no alto; a série aparece no eixo',grLinha(pts,s4,{inv:1,min:1,max:mx,ticks:niceT(1,mx,4).map(v=>Math.max(1,v)).filter((v,i,a)=>a.indexOf(v)===i),fy:v=>v+'º',div:1,lab:false,tit:p=>`${semL(p)} · Série ${p.d}`,aria:'Posição na tabela por semana'}),'',tabView(['Semana','Série','Posição'],pts.map(p=>[semL(p),p.d,p.p+'º de '+p.n])));
  /* 5. força contra o nível da série */
  const s5=[{n:'Força do time',c:CC[0],v:p=>p.f,f:f1},{n:'Nível da série',c:CREF,v:p=>p.nv,f:f1,ref:1}];
  h+=cht('Força do time','contra a média dos rivais da série',grLinha(pts,s5,{fy:v=>v,aria:'Força do time e nível da série'}),legenda(s5),tabView(['Semana','Força','Nível da série'],pts.map(p=>[semL(p),f1(p.f),f1(p.nv)])));
  /* 6. elenco por posição (agora) */
  const rows=posOrd.map(p=>{const js=G.ele.filter(j=>j.pos===p),v=mediaPos(p);return {l:p,v,sub:`${js.length}/${NEED[p]} no elenco`,tip:[`${v||'—'}\tforça dos titulares`,`${js.length}\tjogadores (ideal ${NEED[p]})`]}});
  h+=cht('Força por posição','média dos titulares de cada posição, hoje',grHoriz(rows,Math.round(nivelDiv()),{aria:'Força por posição'}),'',tabView(['Posição','Força dos titulares','Jogadores','Ideal'],rows.map((r,i)=>[posN[posOrd[i]],r.v||'—',G.ele.filter(j=>j.pos===posOrd[i]).length,NEED[posOrd[i]]])));
  /* 7. evolução das crias da base */
  const cr=G.ele.filter(j=>j.cria).sort((a,b)=>potSort(b)-potSort(a)||b.ovr-a.ovr).slice(0,8),nvB=Math.round(nivelDiv());
  const legB=`<div class="lgd"><span><i style="background:${CC[0]}"></i>Força a cada temporada</span><span><i class="band"></i>Teto provável</span><span><i class="ref" style="border-color:${CREF}"></i>Nível da série hoje (${nvB})</span></div>`;
  h+=cht('Evolução da base',`${G.ele.filter(j=>j.cria).length} crias no elenco · base nível ${G.baseLvl||0}`,cr.length?grBase(cr,nvB):`<div class="empty">Nenhum jogador da base no elenco. A base revela ${G.baseLvl>=2?'dois garotos':'um garoto'} ao fim de cada temporada.</div>`,cr.length?legB:'',
    tabView(['Jogador','Temporada','Força','Teto provável'],[].concat(...cr.map(j=>(j.ev||[[G.ano,j.ovr]]).map((e,i,a)=>[j.n,e[0],e[1],i===a.length-1&&potFaixa(j)?potFaixa(j).join('–'):''])))));
  if(typeof vTorcGr==='function')h+=vTorcGr(pts,cht);
  return h+'<div id="gtip" class="gtip" role="status"></div>'}

/* tooltip: monta com textContent, nunca innerHTML */
function gTip(e){const r=e.target.closest&&e.target.closest('.hit'),tip=document.getElementById('gtip');if(!tip)return;
  document.querySelectorAll('svg.gr .xh').forEach(l=>{if(!r||l.ownerSVGElement!==r.ownerSVGElement)l.style.display='none'});
  if(!r){tip.style.display='none';return}
  const svg=r.ownerSVGElement,xh=svg.querySelector('.xh');if(xh&&r.dataset.x){xh.setAttribute('x1',r.dataset.x);xh.setAttribute('x2',r.dataset.x);xh.style.display=''}
  const ls=r.dataset.tip.split('\n');tip.textContent='';const hd=document.createElement('div');hd.className='th';hd.textContent=ls[0];tip.appendChild(hd);
  ls.slice(1).forEach(l=>{const [v,n,c]=l.split('\t'),d=document.createElement('div'),sw=document.createElement('i'),b=document.createElement('b'),s=document.createElement('span');if(c){sw.style.background=c;d.appendChild(sw)}b.textContent=v;s.textContent=' '+n;d.appendChild(b);d.appendChild(s);tip.appendChild(d)});
  tip.style.display='block';const W=tip.offsetWidth,Hh=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+W>innerWidth-8)x=e.clientX-W-14;if(y+Hh>innerHeight-8)y=e.clientY-Hh-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px'}
document.addEventListener('pointermove',gTip);document.addEventListener('pointerdown',gTip);
addEventListener('resize',()=>{if(typeof UI!=='undefined'&&UI.tab==='analise'&&typeof render==='function'){clearTimeout(gW.t);gW.t=setTimeout(render,150)}});
