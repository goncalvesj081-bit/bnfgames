'use strict';
/* FANÁTICO · a partida do Modo Live, nos dois modos. Você contra o chat: os dois lados resolvem o mesmo jogo ao mesmo tempo, escrevendo a resposta. Carregado depois do live.js e antes do sala.js.
   Regra única: cada rodada tem lacunas (`s`); quem preencher primeiro `mt` delas faz gol. Jogos de uma resposta só têm uma lacuna.
   Com público grande, uma resposta do chat só vale quando `duPrec()` pessoas diferentes acertam. Sem público, quem joga é o rival (L.rv).
   Todos contra todos (L.todos): cada pessoa preenche o próprio tabuleiro em segredo e pontua por lacuna e por rapidez; L.fz guarda o que cada um já achou na rodada.
   Quem transmite vê só "Certa" no lugar da resposta, porque a tela dele aparece para todo mundo.
   L.duel=1; L.f: intro, jogo, gol (resultado da rodada), fim. As rodadas ficam em L.r2, a atual em L.R */
const duN=s=>semAc(String(s)).toUpperCase().replace(/[^A-Z0-9]/g,'');
const duArt=s=>String(s).trim().replace(/^((os?|as?|é|e|foi)\s+)+/i,'');
const PRE=['JOAO','JOSE','DIEGO','LEONARDO','MARCOS','GUILHERME','GILBERTO','PAULO','LUIZ','LUIS','CARLOS','RAFAEL','DOUGLAS','JUNIOR','SILVA','SANTOS','ANTONIO'];
/* nome completo, ou um pedaço dele com quatro letras ou mais */
const duNome=(n,dur)=>{const p=n.split(/[^\p{L}]+/u).map(duN).filter(x=>x.length>3&&!(dur&&PRE.includes(x)));return[...new Set([duN(n),...p])]};
const duClube=c=>[...new Set([duN(c.n),duN(c.n.replace(/-[A-Z]{2}$/,'')),...(c.ap&&!APG.includes(c.ap)?[duN(c.ap)]:[])])];
const DMOS={galo:['GALO','GALODOIDO'],taca:['TACA','TROFEU'],treze:['13','TREZE'],manto:['MANTO','CAMISA','CAMISETA'],coroa:['COROA','COROADOREI'],setenta:['71','SETENTAEUM'],punho:['PUNHO','PUNHODOREI','MAO','SOCO'],luva:['LUVA','LUVAS'],chuteira:['CHUTEIRA','CHUTEIRAS'],camisa:['CAMISA','MANTO','CAMISETA'],bola:['BOLA'],estrela:['ESTRELA'],coracao:['CORACAO'],apito:['APITO'],bandeira:['BANDEIRA'],trave:['TRAVE','GOL','BALIZA']};
const duUf=n=>(/^(Bahia|Paraíba)$/.test(n)?'da ':/^(Minas|São Paulo|Santa|Goiás|Pernambuco|Alagoas|Sergipe|Rondônia|Roraima|Mato)/.test(n)?'de ':'do ')+n;
const DK={escala:'Escalação',pal:'Palavra secreta',quem:'Quem sou eu?',clube:'Clube misterioso',caca:'Caça-palavras',mosa:'Mosaico da torcida',lista:'Chuva de clubes'};
const DIC={escala:'escal',pal:'termo',quem:'quem',clube:'cam',caca:'caca',mosa:'mos',lista:'gente'};

const MOSG=['bola','taca','camisa','estrela','coracao','apito','bandeira','trave','luva','chuteira'];

/* ---------- rodadas ---------- */
const duUma=(k,t,n,a,x)=>({k,t,mt:1,T:40,s:[{n,a}],...x});
function duCaca(l){const W=13,H=8,D=[[1,0],[0,1],[1,1],[1,-1]];for(let t=0;t<300;t++){const g=Array.from({length:H},()=>Array(W).fill('')),ps=[];let ok=true;for(const[w]of l){let f=false;for(let k=0;k<90&&!f;k++){const[dx,dy]=pick(D),x=Math.floor(RND()*W),y=Math.floor(RND()*H),ex=x+dx*(w.length-1),ey=y+dy*(w.length-1);if(ex>=W||ey<0||ey>=H)continue;if([...w].every((q,i)=>{const z=g[y+dy*i][x+dx*i];return!z||z===q})){[...w].forEach((q,i)=>g[y+dy*i][x+dx*i]=q);ps.push([x,y,ex,ey]);f=true}}if(!f){ok=false;break}}
  if(ok)return{g:g.map(r=>r.map(q=>q||pick([...'AEIOURSTLNMCDPBGV'])).join('')),ps}}}
const DG={
  escala(c,X,us){const e=X&&mix(X.escal).find(x=>!us.includes(x));if(!e)return;us.push(e);const h=mix(e.s.map((_,i)=>i)).slice(0,5);return{k:'escala',t:'Quem falta neste time?',b:`${e.t}: ${e.s2}`,mt:3,T:70,s:h.map(i=>({n:e.s[i][1],a:duNome(e.s[i][1])})),e:e.s.map((s,j)=>[h.includes(j)?'':s[1],Math.round(8+(90-s[3])*1.1),s[2],h.indexOf(j)])}},
  pal(c,X,us){const l=X?mix(X.pal).slice(0,6).concat(mix(X.perg.filter(q=>/^\p{L}{4,10}$/u.test(q[1])&&!/dest[ea]s|deles|seguintes|abaixo|não|qual foi mesmo/i.test(q[0]))).slice(0,14).map(q=>[letras(q[1]),q[0]])):palavras(c).filter(x=>x[1].endsWith(doC(c))||x[1]==='Tem no nome da cidade').map(([w,d])=>[w,d==='Tem no nome da cidade'?`Tem no nome da cidade ${doC(c)}`:d]);
    const x=mix(l).find(x=>!us.includes(x[0]));if(!x)return;us.push(x[0]);const w=x[0],v=mix([...w].map((_,i)=>i)).slice(0,Math.ceil(w.length*.6));return duUma('pal',/[?.!]$/.test(x[1])?x[1]:x[1]+'.',w,[w],{p:[...w].map((q,i)=>v.includes(i)?q:'_').join('')})},
  quem(c,X,us){const x=X&&mix(X.quem).find(x=>!us.includes(x));if(!x)return;us.push(x);return duUma('quem','Que jogador ou técnico é este?',x.n,duNome(x.n,1),{d:x.p})},
  clube(c,X,us,P){const x=mix(P).find(x=>!us.includes(x)&&x.mas&&x.ap&&x.ano);if(!x)return;us.push(x);return duUma('clube','Que clube é este?',x.n,duClube(x),{cm:[x.c1,x.c2,x.pad],d:pistas(x).slice(0,letras(x.ap).includes(letras(x.n.replace(/-[A-Z]{2}$/,'')))?3:4)})},
  mosa(c,X,us){const k=mix(X?X.mos:MOSG).find(k=>!us.includes(k));if(!k)return;us.push(k);return duUma('mosa','Que desenho está subindo?',MOSN[k],DMOS[k],{m:MOS[k]})},
  caca(c,X,us,P){const L0=X?X.caca.map(w=>[w,X.raiz.caca[w]]):c?palavras(c).filter(x=>x[1].endsWith(doC(c))).concat(Object.entries(PBASE)):P.filter(x=>/^\p{L}{5,9}$/u.test(x.n)).map(x=>[letras(x.n),`Clube ${duUf(UFN[x.uf])}`]),l=mix(L0.filter(x=>x[1]&&x[0].length<9&&!us.includes('c'+x[0]))).slice(0,5);if(l.length<5)return;const g=duCaca(l);if(!g)return;us.push(...l.map(x=>'c'+x[0]));return{k:'caca',t:'Ache cinco palavras na arquibancada',mt:3,T:75,s:l.map(([w])=>({n:w,a:[w]})),q:l.map(([w,d])=>[d,w.length]),...g}},
  lista(c,X,us,P){const g=mix([...new Set(CLUBES.map(x=>x.uf))].map(u=>[UFN[u],CLUBES.filter(x=>x.uf===u)]).concat('ABC'.split('').map(d=>[d,CLUBES.filter(x=>x.d===d)]))).filter(([n,l])=>l.length>4&&l.length<25&&!us.includes('l'+n)),x=c?g.find(z=>z[0]===UFN[c.uf]):g[0];if(!x)return;us.push('l'+x[0]);const mt=x[1].length>=12?5:3;return{k:'lista',t:x[0].length===1?`Clubes da Série ${x[0]} de 2027`:`Clubes ${duUf(x[0])} nas quatro séries`,mt,T:60,s:mix(x[1]).map(z=>({n:z.n,a:duClube(z)}))}}
};
/* tipos na ordem sorteada, sem repetir em seguida; tipo sem material sai da roda */
function duRodadas(tema,n){const c=clube(tema)||null,X=c&&COMPLETO[c.n],P=CLUBES.filter(x=>(tema==='A'?'A':'AB').includes(x.d)),us=[],r=[];let ks=X?['escala','pal','quem','caca','mosa']:c?['pal','mosa','caca','clube','lista']:['clube','lista','pal','caca','mosa'],fila=[],g=0;
  while(r.length<n&&g++<400){if(!fila.length){fila=mix(ks);if(r.length&&fila[0]===r[r.length-1].k)fila.push(fila.shift())}const k=fila.shift();if(r.length&&r[r.length-1].k===k&&ks.length>1&&g<300)continue;const q=DG[k](k==='pal'&&!c?pick(P):c,X,us,P);if(q)r.push(q);else if(c)ks=ks.filter(x=>x!==k)}return r}

/* ---------- partida ---------- */
const DOU=3;/* rodadas a mais, se empatar */
const RIT={r:.7,n:1,c:1.4};
function duComeca(){const td=S.lv.modo==='todos';L={duel:1,todos:td,f:'intro',g:Date.now(),n:S.lv.n,i:0,r2:duRodadas(S.lv.tema,S.lv.n+(td?0:DOU)),pts:[0,0],ac:0,chat:lvC()||slOn(),gente:new Map(),at:new Set(),h:[],sq:[0,0],t0:Date.now(),tx:''};if(td)L.r2.forEach(R=>R.T=Math.round(R.T*(RIT[S.lv.rit]||1)));clearInterval(lvT);lvT=setInterval(duTique,120);slManda()}
function duAbre(){const R=L.R=L.r2[L.i];L.f='jogo';L.t0=Date.now();L.novo=1;L.tx='';L.meio=0;L.fd=[];L.bip=0;L.seg=0;L.fz=new Map();for(const g of L.gente.values())g.rd=0;R.s.forEach(s=>{s.d=0;s.q=new Map()});
  /* rival de quem joga sem público */L.rv=L.chat||L.todos?null:R.mt===1?R.T*(.5+.4*RND()):9+6*RND();slManda()}
const duSeg=()=>(Date.now()-L.t0)/1000,duCt=d=>L.R.s.filter(s=>s.d===d).length;
const duPrec=()=>{const n=Math.max(L.at.size,slOn()?SL.gente.size:0);return n<6?1:n<25?2:n<100?3:n<400?5:8};
const duAcha=(R,v,ja=i=>R.s[i].d)=>{const a=duN(v),b=duN(duArt(v));return a?R.s.findIndex((s,i)=>!ja(i)&&(s.a.includes(a)||s.a.includes(b))):-1};
/* todos contra todos: cada rodada vale até 1.000 pontos, divididos pelas lacunas; na última, o dobro */
const tdNome=()=>limpaN(S.lv.nome)||'Você',tdUlt=()=>L.i===L.n-1;
function tdMarca(id,n,i){const R=L.R,z=L.fz.get(id)||{s:new Set()};if(z.s.has(i)||L.fz.size>20000)return;z.s.add(i);L.fz.set(id,z);const t=duSeg(),p=Math.max(10,10*Math.round(100/R.s.length*(.5+.5*Math.max(0,1-t/R.T))))*(tdUlt()?2:1),g=L.gente.get(id)||{id,p:0,s:0,rd:0};g.n=n;g.p+=p;g.s+=t;g.rd=(g.rd||0)+p;L.gente.set(id,g);
  if(id==='eu'){R.s[i].d='m';R.s[i].em=Date.now();L.ac++;L.tx='';const e=document.getElementById('duin');if(e)e.value='';SOM.ok()}
  const tudo=k=>{const f=L.fz.get(k);return f&&f.s.size===R.s.length};if(!lvC()&&SL.gente.size&&tudo('eu')&&[...SL.gente.keys()].every(k=>tudo('s:'+k)))return duFecha();
  if(id==='eu')duPinta();else if(!L.pq)L.pq=setTimeout(()=>{L.pq=0;duPinta()},250)}
function duMarca(i,d,q){const s=L.R.s[i];s.d=d;s.w=q;s.em=Date.now();L.fd.unshift([s.n,d,q]);if(d==='m'){L.ac++;L.tx='';const e=document.getElementById('duin');if(e)e.value=''}else for(const[id,n]of s.q){const g=L.gente.get(id)||{id,p:0,s:1};g.n=n;g.p++;L.gente.set(id,g)}
  if(duCt(d)>=L.R.mt)duFecha(d);else if(L.R.s.every(s=>s.d))duFecha();else{SOM[d==='m'?'ok':'tap']();duPinta();slManda()}}
/* palpite de quem transmite: vale na hora em que a palavra fica pronta; com menos de quatro letras, só no Enter */
function duMeu(v,ent){L.tx=v;if(L.f!=='jogo')return;const i=duAcha(L.R,v),n=duN(v);if(i>=0&&(ent||n.length>3||/^\d+$/.test(n)))return L.todos?tdMarca('eu',tdNome(),i):duMarca(i,'m','Você');
  if(ent&&n){L.tx='';const e=document.getElementById('duin');if(e){e.value='';e.classList.remove('nao');void e.offsetWidth;e.classList.add('nao')}SOM.no()}}
/* palpite do chat ou do celular */
function duChute(id,nome,txt){if(!L.duel||L.f!=='jogo'||!L.chat||String(txt).length>60)return;if(L.at.size<20000)L.at.add(id);if(L.todos){const z=L.fz.get(id),i=duAcha(L.R,txt,i=>z&&z.s.has(i));if(i>=0)tdMarca(id,nome,i);return}const i=duAcha(L.R,txt);if(i<0)return;const s=L.R.s[i];if(s.q.has(id)||s.q.size>50)return;s.q.set(id,nome);if(s.q.size>=duPrec())duMarca(i,'c',[...s.q.values()][0]);else{duPinta();if(!L.pm)L.pm=setTimeout(()=>{L.pm=0;slManda()},600)}}
function duFecha(d){if(L.f!=='jogo')return;if(L.todos){const l=[...L.gente.values()].filter(g=>g.rd).sort((a,b)=>b.rd-a.rd);L.f='gol';L.novo=1;L.t1=Date.now();L.mr=l[0];L.nr=l.length;L.gd=l[0]?l[0].id==='eu'?'m':'c':0;L.h.push([L.gd==='m',L.gd==='c']);slManda();SOM[l[0]?'gol':'no']();if(UI.v==='live')render();return}
  const a=duCt('m'),b=duCt('c');if(!d&&L.R.mt>1&&a!==b)d=a>b?'m':'c';L.f='gol';L.novo=1;L.gd=d||0;L.t1=Date.now();if(d){const k=d==='m'?0:1;L.pts[k]++;L.sq[k]++;L.sq[1-k]=0}else L.sq=[0,0];L.h.push([d==='m',d==='c']);slManda();if(d==='m'){SOM.gol();SOM.torcida(1)}else SOM.no();if(UI.v==='live')render()}
const duMais=()=>L.i<L.n-1||!L.todos&&L.pts[0]===L.pts[1]&&L.i<L.r2.length-1;
function duSegue(){if(L.f!=='gol')return;if(duMais()){L.i++;duAbre();return}clearInterval(lvT);L.f='fim';L.novo=1;slManda();const c=clube(S.lv.tema)||BR;prog(c.n);rkSoma(c,L.ac);if(L.todos||L.pts[0]>=L.pts[1])SOM.festa()}
function duTique(){if(UI.v!=='live'){clearInterval(lvT);return}const s=duSeg();
  if(L.f==='intro'){const n=3-Math.floor(s);if(n<1){duAbre();SOM.gol();render()}else{const e=document.getElementById('lvn');if(e&&e.textContent!==String(n)){e.textContent=n;SOM.tap()}}return}
  if(L.f==='gol'){const r=Math.ceil(7-(Date.now()-L.t1)/1000),e=document.getElementById('dusg');if(L.seg)return;if(e)e.textContent=r>0?` em ${r}`:'';if(r<=0){duSegue();render()}return}
  if(L.f!=='jogo')return;const R=L.R,r=Math.max(0,Math.ceil(R.T-s)),e=document.getElementById('lvr');if(e){e.textContent=r;e.closest('.rel').classList.toggle('pouco',r<=10);if(r<=10&&r&&r!==L.bip){L.bip=r;tom(880,0,.06,'sine',.07)}}
  if(!L.meio&&s>=R.T/2){L.meio=1;duPinta();slManda()}
  if(L.rv&&s>=L.rv){L.rv=R.mt===1?0:s+9+7*RND();const l=R.s.map((x,i)=>x.d?-1:i).filter(i=>i>=0);duMarca(pick(l),'c','Rival');return}
  if(s>=R.T)duFecha()}

/* ---------- tabuleiro: o mesmo desenho na live e no celular ----------
   só o que já foi achado leva o nome; `fim` revela tudo. O celular confere o palpite pelo código em h, sem receber a resposta escrita */
const duCod=(g,i,a)=>hashS(g+':'+i+':'+a);
/* eu: o tabuleiro de quem transmite. No todos contra todos o público recebe tudo vazio até a rodada acabar */
const CTA='Certa';
function duPub(eu){const R=L.R,f=L.f!=='jogo',m=L.meio||f,td=L.todos,ab=s=>f||s.d&&!td;return{k:R.k,t:R.t,b:R.b,mt:R.mt,T:R.T,s:R.s.map(s=>[ab(s)?s.n:eu&&s.d?CTA:'',td&&!eu?0:s.d||0,s.d&&!td?s.w:'',m?s.n[0]:'']),e:R.e,g:R.g,q:R.q,ps:R.ps&&R.ps.map((p,i)=>ab(R.s[i])?p:0),p:R.p,d:R.d,m:R.m,cm:R.cm}}
const duCls=s=>s[1]==='m'?'m':s[1]==='c'?'c':'x';
function duTab(b,s,f){const nv=i=>L.duel&&b.k&&L.R&&L.R.s[i]&&L.R.s[i].em&&Date.now()-L.R.s[i].em<700?'nova':'',um=b.s[0],so=um[0]&&b.s.length===1,g=f||so&&um[0]!==CTA,sel=f||so?`<strong class="${duCls(um)}">${esc(um[0])}</strong>`:'';
  if(b.k==='escala')return `<div class="dcp">${b.e.map(([n,x,y,i])=>{const z=i>=0&&b.s[i];return `<span class="${z?z[0]?duCls(z)+' '+nv(i):'f':''}" style="left:${x}%;top:${y}%">${z?z[0]?esc(z[0]):z[3]?esc(z[3])+'…':'?':esc(n)}</span>`}).join('')}</div>`;
  if(b.k==='lista')return `<div class="dls ${b.s.length>12?'mt':''}">${b.s.map((z,i)=>`<span class="${z[0]?duCls(z)+' '+nv(i):'f'}">${z[0]?esc(z[0]):z[3]?esc(z[3])+'…':'?'}</span>`).join('')}</div>`;
  if(b.k==='caca'){const on={};b.ps.forEach((p,i)=>{if(!p)return;const[x,y,ex,ey]=p,n=Math.max(Math.abs(ex-x),Math.abs(ey-y)),dx=Math.sign(ex-x),dy=Math.sign(ey-y);for(let k=0;k<=n;k++)on[(x+dx*k)+','+(y+dy*k)]=duCls(b.s[i])});
    return `<div class="dcc"><div class="dcg" style="--w:${b.g[0].length}">${b.g.map((r,y)=>[...r].map((q,x)=>`<i class="${on[x+','+y]||''}">${esc(q)}</i>`).join('')).join('')}</div><ul>${b.q.map(([d,n],i)=>{const z=b.s[i];return `<li class="${z[0]?duCls(z)+' '+nv(i):''}"><b>${z[0]?esc(z[0]):esc(d)}</b><small>${z[0]?esc(d):`${n} letras${z[3]?', começa com '+esc(z[3]):''}`}</small></li>`}).join('')}</ul></div>`}
  if(b.k==='mosa')return `<div class="dmo">${lvMosa(b.m,b.T,g?999:s)}${sel}</div>`;
  if(b.k==='pal')return g?`<div class="lpl dpl ${duCls(um)}" style="--n:${um[0].length}">${[...um[0]].map(x=>`<i><b>${esc(x)}</b></i>`).join('')}</div>`:`<div class="dpl">${lvPalv(b.p,b.T,s)}${sel}</div>`;
  const cm=b.cm?`<div class="dcm"><div class="${g?'':'zoom'}" style="--t:${b.T*.8}s;animation-delay:-${s}s">${camisa({c1:b.cm[0],c2:b.cm[1],pad:b.cm[2],i:'dm'},340)}</div></div>`:'';
  return `<div class="dqm ${cm?'com':''}">${cm}<div>${lvPistas(b.d,b.T*.85*5/b.d.length,g?999:s)}${sel}</div></div>`}

/* ---------- telas ---------- */
const duPips=(n,mt,c)=>mt>1?`<span class="dpp ${c}" aria-label="${n} de ${mt}">${Array.from({length:mt},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`:'';
/* todos contra todos: os meus pontos de um lado e, do outro, o melhor dos outros */
const tdQt=()=>`${duCt('m')} de ${L.R.s.length}`;
function tdLados(){const e=L.gente.get('eu'),l=lvTop(1e5),i=l.findIndex(g=>g.id!=='eu'),o=l[i],cx=(d,n,s,p)=>`<div class="dl td ${d}"><div><span>${esc(n)}</span><small>${s}</small></div><strong>${mil(p)}</strong></div>`;return[cx('m',tdNome(),lvPos().replace('Você: ',''),e?e.p:0),o?cx('c',o.n,i?`${i+1}º`:'Na frente',o.p):cx('c',`${Math.max(SL.gente.size,L.at.size)+1} jogando`,'Ninguém pontuou',0)]}
const tdLista=()=>{const l=lvTop(8);return l.length?l.map((g,i)=>`<li class="${g.id==='eu'?'eu':''}"><b>${i+1}</b><span>${esc(g.n)}</span><strong>${g.rd?`<i>+${mil(g.rd)}</i> `:''}${mil(g.p)}</strong></li>`).join(''):'<li class="v">Quem acertar aparece aqui.</li>'};
const tdPend=()=>duCt('m')===L.R.s.length?'Você fechou a rodada. Esperando os outros.':L.R.s.length>1?`Você achou ${tdQt()}`:'';
const duLados=()=>L.todos?tdLados():[['m','Você',0],['c',lvRiv(),1]].map(([d,n,k])=>`<div class="dl ${d} ${L.f==='gol'&&L.gd===d?'fez':''}"><div><span>${n}</span>${duPips(Math.min(duCt(d),L.R.mt),L.R.mt,d)}</div><strong>${L.pts[k]}</strong></div>`);
function duPend(){const p=duPrec(),m=Math.max(0,...L.R.s.filter(s=>!s.d).map(s=>s.q.size));return L.chat&&p>1?m?`Quase! ${m} de ${p} do chat acertaram`:`Uma resposta do chat vale com ${p} pessoas acertando`:''}
const duFeed=()=>L.fd.length?L.fd.slice(0,6).map(([n,d,q])=>`<li class="${d}"><b>${esc(n)}</b><span>${esc(q)}</span></li>`).join(''):'<li class="v">Quem acertar aparece aqui.</li>';
const duNum=()=>L.todos&&tdUlt()?`Última rodada, vale o dobro`:L.i>=L.n?'Gol de ouro':`Rodada ${L.i+1} de ${L.n}`;
/* atualiza só o que mudou: redesenhar a tela tiraria o cursor de quem está digitando */
function duPinta(){if(UI.v!=='live'||L.f!=='jogo')return;const du=app.querySelector('.du');if(du)du.classList.remove('nv');/* senão a entrada do tabuleiro repete a cada acerto */const p=(id,h)=>{const e=document.getElementById(id);if(e&&e.innerHTML!==h)e.innerHTML=h};const[a,b]=duLados();p('dula',a);p('dulb',b);p('dub',duTab(duPub(1),duSeg(),0));p('duf',L.todos?tdLista():duFeed());p('dupe',esc(L.todos?tdPend():duPend()))}
function vDu(){const R=L.R,f=L.f==='gol',s=Math.min(R.T,duSeg()),[a,b]=duLados(),nv=L.novo;L.novo=0;const lado=S.lv.cam||L.chat,k=L.gd==='m'?0:1,sq=L.sq[k];
  return `<div class="lv du d-${R.k} ${nv?'nv':''} ${f?'acab':''} ${S.lv.cam?camC():lado?'ccd ctm':''}"><header><button class="volta" data-a="lvSai" aria-label="Sair da partida"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button><div id="dula">${a}</div>
  <div class="rel ${f?'fora':''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="an" cx="50" cy="50" r="44" pathLength="100" style="--t:${R.T}s;animation-delay:-${s}s"/></svg><b id="lvr">${f?`${Math.min(L.i+1,L.n)}/${L.n}`:Math.max(0,Math.ceil(R.T-s))}</b></div><div id="dulb">${b}</div>${btSom()}</header>
  ${f&&L.todos?`<div class="dug td ${L.gd||'n'}" role="status"><h1>${L.mr?`${esc(L.mr.id==='eu'?'Você':L.mr.n)} fez ${mil(L.mr.rd)}`:'Ninguém pontuou'}</h1>${L.mr?`<p>Melhor da rodada. ${L.nr} de ${Math.max(SL.gente.size,L.at.size)+1} ${L.nr===1?'pontuou':'pontuaram'}.</p>`:''}</div>`:f?`<div class="dug ${L.gd||'n'}" role="status"><h1>${L.gd==='m'?'GOL SEU!':L.gd==='c'?`GOL DO ${lvRiv().toUpperCase()}!`:'NINGUÉM MARCOU'}</h1>${L.gd&&sq>1?`<p>${sq} gols seguidos</p>`:''}</div>`
    :`<div class="dut"><p>${icone(DIC[R.k])}<b>${DK[R.k]}</b><span>${duNum()}</span></p><h1>${esc(R.t)}</h1>${R.b?`<p>${esc(R.b)}</p>`:''}</div>`}
  <div class="dub" id="dub">${duTab(duPub(1),s,f)}</div>
  ${f?`<div class="dupx"><button class="bt vazio" data-a="duEsp">${L.seg?'Pausado':'Pausar'}</button><button class="bt" data-a="duSg">${duMais()?L.i===L.n-1?'Ir para o gol de ouro':'Próxima':'Ver o resultado'}<span id="dusg"></span></button></div>`
    :`<form class="duin" id="duif"><input id="duin" ${nv||document.activeElement&&document.activeElement.id==='duin'?'data-foco':''} aria-label="Sua resposta" placeholder="${L.todos?R.k==='lista'?'Escreva todos que você souber':R.s.length>1?`Escreva as ${R.s.length} respostas`:'Escreva a resposta':R.mt>1?`Escreva: ${R.mt} acertos valem o gol`:'Escreva a resposta'}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send" maxlength="30" value="${esc(L.tx)}"><p><span id="dupe">${esc(L.todos?tdPend():duPend())}</span>${lvC()?'<span>Chat, escreva a resposta.</span>':''} <span id="lvs"></span>${L.todos?'<button type="button" class="dufm" data-a="duFim">Encerrar a rodada</button>':''}</p></form>`}
  ${lado?lvLado(L.chat?lvSala()+(L.todos?`<div class="tops tdl"><h2>Classificação</h2><ol id="duf">${tdLista()}</ol></div>`:`<div class="tops duf"><h2>Últimos acertos</h2><ul id="duf">${duFeed()}</ul></div>`):''):''}</div>`}

Object.assign(AC_,{duFim(){duFecha()},duSg(){duSegue()},duEsp(){L.seg=!L.seg;if(!L.seg)L.t1=Date.now();SOM.tap()}});
document.addEventListener('input',e=>{if(e.target.id==='duin')duMeu(e.target.value,0)});
document.addEventListener('submit',e=>{if(e.target.id==='duif'){e.preventDefault();duMeu(document.getElementById('duin').value,1)}});
document.addEventListener('keydown',e=>{if(UI.v!=='live'||!L.duel||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const b=e.target.closest&&e.target.closest('button');
  if(L.f==='gol'&&e.key==='Enter'&&!b&&Date.now()-L.t1>900){e.preventDefault();act('duSg')}else if(L.f==='jogo'&&e.key.length===1&&e.key!==' '&&e.target.id!=='duin'){const i=document.getElementById('duin');if(i)i.focus()}});

/* ---------- celular do público ---------- */
const duMsg=()=>P.dm||(P.st.f==='gol'?'':'Escreva e toque em Enviar.');
/* no todos contra todos, o celular mostra o que a própria pessoa já achou (P.feitas guarda o que ela escreveu) */
function duOnde(g,w){for(let y=0;y<g.length;y++)for(let x=0;x<g[0].length;x++)for(const[a,b]of[[1,0],[0,1],[1,1],[1,-1]])if([...w].every((q,k)=>(g[y+b*k]||'')[x+a*k]===q))return[x,y,x+a*(w.length-1),y+b*(w.length-1)];return 0}
function duMeuT(s){const b=s.du;if(!s.td)return b;const eu=b.s.map((_,j)=>P.feitas[s.i+'.'+j]);return{...b,s:b.s.map((z,j)=>eu[j]?[z[0]||eu[j],'m','',z[3]]:z),ps:b.ps&&b.ps.map((p,j)=>p||eu[j]&&duOnde(b.g,duN(duArt(eu[j]))))}}
const tdPos=s=>`Você está em ${s.eu.pos}º, com ${mil(s.eu.p)} pontos.`;
function duPlat(s){const b=duMeuT(s),f=s.f==='gol',me=(Date.now()-s.t0)/1000;return `${f&&s.td?`<div class="dug ${s.eu&&s.eu.rd?'m':'n'}" role="status"><h1>${s.eu&&s.eu.rd?`+${mil(s.eu.rd)}`:'Não pontuou'}</h1>${s.eu?`<p>${tdPos(s)}</p>`:''}</div>`:f?`<div class="dug ${s.gd||'n'}" role="status"><h1>${s.gd==='c'?'GOL DO CHAT!':s.gd==='m'?'Gol do streamer':'Ninguém marcou'}</h1><p>Chat ${s.p[1]} a ${s.p[0]}</p></div>`:`<div class="dut"><p><b>${DK[b.k]}</b><span>${s.td&&s.i===s.n-1?'Última, vale o dobro':s.i>=s.n?'Gol de ouro':`Rodada ${s.i+1} de ${s.n}`}</span></p><h1>${esc(b.t)}</h1>${b.b?`<p>${esc(b.b)}</p>`:''}</div>
  <form id="duv" class="busca"><div class="dvi"><input id="dvin" ${document.activeElement&&document.activeElement.id==='dvin'?'data-foco':''} aria-label="Sua resposta" placeholder="Sua resposta" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="30" value="${esc(P.tx||'')}"><button class="bt" type="submit">Enviar</button></div></form><p class="aviso" id="dvm" role="status">${esc(duMsg())}</p>`}
  <div class="dub" id="dub">${duTab(b,me,f)}</div><p class="dvp" id="dvp">${duPlac(s)}</p>`}
const duPlac=s=>{const n=d=>s.du.s.filter(z=>z[1]===d).length;return s.td?s.f==='gol'?'':s.du.s.length>1?`Você achou ${s.du.s.filter((_,j)=>P.feitas[s.i+'.'+j]).length} de ${s.du.s.length}.`:'':s.f==='gol'?`Seus acertos: ${P.ac}`:s.du.mt>1?`Chat ${n('c')}, streamer ${n('m')}. Quem fizer ${s.du.mt} marca.`:`Placar: chat ${s.p[1]} a ${s.p[0]}`};
const duPlatP=s=>{const e=document.getElementById('dub');if(e&&s.du){e.innerHTML=duTab(duMeuT(s),(Date.now()-s.t0)/1000,s.f==='gol');document.getElementById('dvp').innerHTML=duPlac(s)}};
async function duManda(v){const s=P.st;P.tx='';const c=P.f==='cego';if(!c&&(!s||s.f!=='jogo'))return;const a=[duN(v),duN(duArt(v))];if(!a[0])return;let i=-1;if(!c){i=s.du.h.findIndex((h,j)=>!(s.td&&P.feitas[s.i+'.'+j])&&h.some(x=>a.some(y=>x===duCod(s.g,s.i+'.'+j,y))));if(i<0){P.dm=s.td&&s.du.h.some((h,j)=>h.some(x=>a.some(y=>x===duCod(s.g,s.i+'.'+j,y))))?'Você já achou essa.':'Não é essa. Tente outra.';SOM.no();return}
    if(s.du.s[i][1]){P.dm='Essa já foi. Tente outra.';return}const k=s.i+'.'+i;if(P.feitas[k]){P.dm='Você já mandou essa.';return}P.feitas[k]=s.td?(['pal','caca'].includes(s.du.k)?duN(duArt(v)):v.trim().slice(0,30)):1;if(s.td)duPlatP(s)}
  P.dm='Certo! Enviando.';SOM.ok();try{await pFala({e:'c',tx:v.slice(0,40),...(c?{}:{i:s.i,g:s.g})});if(!c)P.ac++;P.dm=c?'Enviado. Olhe a live.':s.td?'Certo!':'Certo! Foi para o time do chat.'}catch(e){if(!c){delete P.feitas[s.i+'.'+i];if(s.td)duPlatP(P.st)}P.dm='Não foi. Tente de novo.'}}
document.addEventListener('submit',async e=>{if(e.target.id!=='duv')return;e.preventDefault();const i=document.getElementById('dvin'),v=i.value;i.value='';i.focus();await duManda(v);const m=document.getElementById('dvm');if(m)m.textContent=duMsg()});
document.addEventListener('input',e=>{if(e.target.id==='dvin')P.tx=e.target.value});
/* o que chega da rede: só passa o que tem o formato certo */
function duLimpa(d){const A=(x,n)=>(Array.isArray(x)?x:[]).slice(0,n),num=x=>Number.isFinite(x)?x:0;if(!d||!DK[d.k])return;const s=A(d.s,24).map(z=>[txt((z||[])[0],30),['m','c'].includes((z||[])[1])?z[1]:0,limpaN((z||[])[2]),txt((z||[])[3],1)]);if(!s.length)return;
  const b={k:d.k,t:txt(d.t,160),b:d.b?txt(d.b,120):'',mt:Math.max(1,Math.min(9,d.mt|0)),T:Math.max(10,Math.min(120,num(d.T))),s,h:A(d.h,24).map(x=>A(x,8))};
  if(d.k==='escala'){b.e=A(d.e,11).map(z=>[txt((z||[])[0],30),num((z||[])[1]),num((z||[])[2]),Math.max(-1,Math.min(s.length-1,(z||[])[3]|0))])}
  if(d.k==='caca'){b.g=A(d.g,10).filter(x=>/^[A-Z]{5,16}$/.test(x));if(!b.g.length)return;b.q=s.map((_,i)=>{const z=A(d.q,9)[i]||[];return[txt(z[0],60),z[1]|0]});b.ps=s.map((_,i)=>{const z=A(d.ps,9)[i];return Array.isArray(z)&&z.length===4&&z.every(x=>x>=0&&x<16)?z.map(x=>x|0):0})}
  if(d.k==='mosa'){b.m=A(d.m,12);if(b.m.length!==12||!b.m.every(x=>/^[.#a-z]{12}$/.test(x)))return}
  if(d.k==='pal'){b.p=/^[A-Z_]{3,12}$/.test(d.p)?d.p:'';if(!b.p)return}
  if(d.k==='quem'||d.k==='clube'){b.d=A(d.d,5).map(x=>txt(x,120));if(!b.d.length)return}
  if(d.k==='clube'){const c=A(d.cm,3);b.cm=[cor6(c[0]),cor6(c[1]),/^[vhdbtl]$/.test(c[2])?c[2]:'l']}return b}
