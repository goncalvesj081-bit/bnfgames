'use strict';
/* BOLEIRO · aba Análise: gráficos em SVG sem biblioteca (cópia adaptada do Diretoria), tooltip e vAnalise(). 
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

function kpi(l,v,sub){return `<div class="kpi"><span>${l}</span><b>${v}</b><i>${sub||''}</i></div>`}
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

/* ---------- aba Análise ---------- */
function vAnalise(){const G=S.g,P=S.p,jan=UI.anJan||1000,todos=(G.serie||[]).slice();
  const pts=jan===40?todos.filter(p=>p.y===G.ano):jan===120?todos.filter(p=>p.y>=G.ano-2):todos;
  const per=`<div class="seg">${[[40,'Temporada'],[120,'3 temporadas'],[1000,'Carreira']].map(([k,l])=>`<button class="${jan===k?'on':''}" data-a="anJan" data-v="${k}">${l}</button>`).join('')}</div>`;
  const C=G.car,T=G.temp,f=potFaixa();let h=`<div class="ttl"><h1>Análise</h1>${per}</div>`;
  h+=`<div class="kpis">${kpi('Força',ovr(),f?'potencial provável '+f[0]+'–'+f[1]:'no auge ou depois dele')}${kpi('Carreira',pl(C.j,'jogo'),pl(C.g,'gol')+' · '+C.a+' assist.')}${kpi('Nota na temporada',T.nn?f1(T.ns/T.nn):'—',T.j+' jogos')}${kpi('Patrimônio',mi(patrimonio()),'conta, aplicação e bens')}</div>`;
  if(pts.length<2)return h+`<div class="pn"><div class="empty">Os gráficos aparecem depois das primeiras semanas. Jogue algumas e volte aqui.</div></div>`;
  const cht=(t,sub,body,leg,tab)=>`<div class="pn gpn"><h3>${t} <span>${sub}</span></h3>${leg||''}<div class="gw">${body}</div>${tab}</div>`;
  const s1=[{n:'Sua força',c:CC[0],v:p=>p.o,f:f1},{n:'Nível da divisão',c:CREF,v:p=>p.nv,f:v=>Math.round(v),ref:1}];
  h+=cht('Força','contra o nível médio da divisão do seu clube',grLinha(pts,s1,{fy:v=>v,aria:'Força por semana'}),legenda(s1),tabView(['Semana','Força','Nível da divisão'],pts.map(p=>[semL(p),f1(p.o),p.nv==null?'—':Math.round(p.nv)])));
  const s2=[{n:'Forma',c:CC[0],v:p=>p.fo,f:v=>v},{n:'Moral',c:CC[1],v:p=>p.mo,f:v=>v}];
  h+=cht('Forma e moral','de 0 a 100',grLinha(pts,s2,{min:0,max:100,ticks:[0,25,50,75,100],aria:'Forma e moral por semana'}),legenda(s2),tabView(['Semana','Forma','Moral'],pts.map(p=>[semL(p),p.fo,p.mo])));
  const tp=G.hist.map(r=>({y:r.ano,g:r.g,a:r.a,n:r.nota,j:r.j})).concat(S.phase==='car'?[{y:G.ano,g:T.g,a:T.a,n:T.nn?T.ns/T.nn:null,j:T.j,agora:1}]:[]).filter(r=>jan===1000||r.y>=G.ano-(jan===120?2:0));
  if(tp.length){const s3=[{n:'Gols',c:CC[0]},{n:'Assistências',c:CC[1]}];
    h+=cht('Gols e assistências','por temporada, como profissional',grBarras(tp.map(r=>({l:String(r.y),t:r.y+(r.agora?' (em andamento)':''),vals:[r.g,r.a]})),s3,{fy:v=>v,ft:v=>String(v),aria:'Gols e assistências por temporada'}),legenda(s3),tabView(['Temporada','Jogos','Gols','Assistências','Nota'],tp.map(r=>[r.y,r.j,r.g,r.a,r.n?f1(r.n):'—'])));
    const tn=tp.filter(r=>r.n);if(tn.length)h+=cht('Nota média','por temporada (6 é regular, 7 é bom, 8 é excelente)',grBarras(tn.map(r=>({l:String(r.y),vals:[Math.round(r.n*10)/10]})),[{n:'Nota',c:CC[2]}],{fy:v=>v,ft:f1,aria:'Nota média por temporada'}),'',tabView(['Temporada','Nota'],tn.map(r=>[r.y,f1(r.n)])))}
  const s4=[{n:'Patrimônio',c:CC[3],v:p=>p.pa,f:mi,fs:miC}];
  h+=cht('Patrimônio','conta, aplicação e bens',grLinha(pts,s4,{zero:1,fy:miC,aria:'Patrimônio por semana'}),'',tabView(['Semana','Patrimônio'],pts.map(p=>[semL(p),mi(p.pa)])));
  return h+'<div id="gtip" class="gtip" role="status"></div>'}
