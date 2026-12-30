'use strict';
/* FANÁTICO · base: utilidades, versão, save, som, tema e desenhos */
const VERSION='1.1.0';
const CHANGELOG=[['1.1.0','Ranking online de acertos: semana, geral e por clube.'],['1.0.0','Estreia: 160 clubes no álbum, Atlético-MG completo com oito jogos e o clube misterioso do dia.']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hashS=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
/* sorteio: com #dev&seed=N fica reproduzível */
const DEV=/#.*dev/.test(location.hash);let RND=Math.random;
{const m=/seed=(\d+)/.exec(location.hash);if(DEV&&m){let a=+m[1];RND=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}}
const seedR=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(a,r)=>a[Math.floor((r||RND)()*a.length)];
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor((r||RND)()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const semAc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const letras=s=>semAc(s).toUpperCase().replace(/[^A-Z]/g,'');
const hojeISO=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(x)))};

/* ---------- save ---------- */
const KEY='fanatico_v1',SAVE_VERSION=2;
const novoSave=()=>({sv:SAVE_VERSION,cl:{},ult:null,som:1,dia:{d:'',ch:[],ok:null},seq:{n:0,d:''},rk:{tk:null,ap:'',torce:'',fila:{},envio:null}});
/* sempre aditivo: campo novo entra aqui com valor padrão, nada é apagado nem renomeado */
function migrate(s){const p=novoSave();if(!s||typeof s!=='object')return p;for(const k in p)if(s[k]===undefined||s[k]===null&&p[k]!==null)s[k]=p[k];s.sv=SAVE_VERSION;return s}
let S=novoSave();
try{S=migrate(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* progresso de um clube: j[jogo]={e:melhor estrela, n:partidas}, u[lista]=itens já vistos. A chave é o nome do clube */
const prog=n=>S.cl[n]=S.cl[n]||{j:{},u:{}};
/* sorteia n itens da lista dando preferência aos que ainda não saíram */
function inedito(nome,lista,arr,n){const p=prog(nome);let u=p.u[lista]||[];const id=x=>arr.indexOf(x);let livres=arr.filter(x=>!u.includes(id(x)));
  if(livres.length<n){const resto=arr.filter(x=>u.includes(id(x)));livres=mix(livres).concat(mix(resto).slice(0,n-livres.length));u=[]}else livres=mix(livres);
  const r=livres.slice(0,n);p.u[lista]=u.concat(r.map(id));salva();return mix(r)}

/* ---------- som ---------- */
let AC=null;
function tom(f,t,d,tipo,v,f2){if(!S.som)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=tipo||'triangle';o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0.0001,a);g.gain.exponentialRampToValueAtTime(v||.12,a+.015);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+d+.02)}catch(e){}}
const SOM={ok(){tom(660,0,.1);tom(880,.09,.16)},no(){tom(200,0,.22,'square',.06,120)},tap(){tom(420,0,.04,'sine',.05)},
  gol(){[523,659,784,1047].forEach((f,i)=>tom(f,i*.08,.2))},festa(){[523,659,784,659,784,1047].forEach((f,i)=>tom(f,i*.12,.25))},
  galo(){tom(520,0,.13,'sawtooth',.07,700);tom(620,.16,.13,'sawtooth',.07,820);tom(700,.33,.22,'sawtooth',.08,1050);tom(1050,.56,.6,'sawtooth',.08,430)}};

/* ---------- cores e tema ---------- */
const UFN={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
const REG={Norte:['AC','AP','AM','PA','RO','RR','TO'],Nordeste:['AL','BA','CE','MA','PB','PE','PI','RN','SE'],'Centro-Oeste':['DF','GO','MT','MS'],Sudeste:['ES','MG','RJ','SP'],Sul:['PR','RS','SC']};
const regDe=uf=>Object.keys(REG).find(r=>REG[r].includes(uf));
const lum=h=>{const v=[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const tinta=h=>lum(h)>.36?'#111111':'#FFFFFF';
/* cor de destaque legível sobre fundo branco */
const acento=c=>lum(c.c1)<.2?c.c1:lum(c.c2)<.2?c.c2:'#1A1A1A';
const BR={n:'Brasil',sg:'BRA',cid:'',uf:'BR',c1:'#006B3F',c2:'#FFCE00',d:'',ano:0,ap:'',mas:'',est:'',pad:'l'};
const clube=n=>n==='Brasil'?BR:CLUBES.find(c=>c.n===n);
function tema(c){const s=document.documentElement.style,a=acento(c);s.setProperty('--c1',c.c1);s.setProperty('--c2',c.c2);s.setProperty('--t1',tinta(c.c1));s.setProperty('--ac',a);s.setProperty('--ta',tinta(a));
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c.c1}
/* bandeirão com o padrão da camisa (genérico) */
function pano(c){const a=c.c1,b=c.c2;switch(c.pad){
  case'v':return `repeating-linear-gradient(90deg,${a} 0 38px,${b} 38px 76px)`;
  case'h':return `repeating-linear-gradient(180deg,${a} 0 34px,${b} 34px 68px)`;
  case'd':return `linear-gradient(152deg,${a} 0 38%,${b} 38% 60%,${a} 60%)`;
  case'b':return `linear-gradient(180deg,${a} 0 30%,${b} 30% 42%,${a} 42% 50%,${b} 50% 62%,${a} 62%)`;
  case't':return `repeating-linear-gradient(90deg,${a} 0 46px,#fff 46px 52px,${b} 52px 98px,#fff 98px 104px)`;
  default:return `linear-gradient(115deg,${a} 0 72%,${b} 72% 79%,${a} 79% 84%,${b} 84% 87%,${a} 87%)`}}
function escudo(c,sz){sz=sz||44;const la=lum(c.c1),lb=lum(c.c2),t=(Math.max(la,lb)+.05)/(Math.min(la,lb)+.05)>=3.2?c.c2:tinta(c.c1),g=c.sg.length>2?12:14;let m='';const id='e'+(c.i===undefined?'b':c.i)+'_'+sz;
  if(c.pad==='v')m=`<path d="M8 13h6v32H8zM20 13h6v32h-6zM32 13h6v32h-6z" fill="${c.c2}" opacity=".28"/>`;
  if(c.pad==='h')m=`<path d="M0 18h46v5H0zM0 29h46v5H0zM0 40h46v5H0z" fill="${c.c2}" opacity=".28"/>`;
  if(c.pad==='d')m=`<path d="M3 12l10 0 26 26-5 8z" fill="${c.c2}" opacity=".3"/>`;
  return `<svg class="esc" width="${sz}" height="${Math.round(sz*1.13)}" viewBox="0 0 46 52" aria-hidden="true"><clipPath id="${id}"><path d="M3 3h40v23c0 13-9 19-20 24C12 45 3 39 3 26z"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h46v52H0z" fill="${c.c1}"/>${m}<path d="M0 0h46v13H0z" fill="${c.c2}"/></g><path d="M3 3h40v23c0 13-9 19-20 24C12 45 3 39 3 26z" fill="none" stroke="#111" stroke-width="2"/><text x="23" y="32" text-anchor="middle" font-size="${g}" font-weight="900" font-family="Archivo,Arial,sans-serif" fill="${t}" stroke="${c.c1}" stroke-width="3" paint-order="stroke">${esc(c.sg)}</text></svg>`}
const estrelas=(n,t)=>`<span class="est" role="img" aria-label="${n} de ${t||3} estrelas">${Array.from({length:t||3},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;

/* ---------- desenhos em mosaico (10 x 10, desenhos próprios) ---------- */
const MOS={
galo:['..##......','.###....##','#####..###','.####.####','..########','..#######.','..#######.','...#####..','....#.#...','...##.##..'],
taca:['.########.','##########','#.######.#','##.####.##','.##.##.##.','....##....','....##....','...####...','..######..','..######..'],
raio:['.....####.','....####..','...####...','..####....','.########.','....####..','...####...','..###.....','.##.......','#.........'],
camisa:['.###..###.','##########','##########','#.######.#','..######..','..######..','..######..','..######..','..######..','..######..'],
coroa:['....##....','#...##...#','##.####.##','##.####.##','##########','##########','##########','.########.','..........','##########'],
bola:['...####...','.##....##.','.#..##..#.','#..####..#','#.######.#','#..####..#','##.#..#.##','.##....##.','.########.','...####...'],
estrela:['....##....','....##....','...####...','##########','.########.','..######..','..######..','.###..###.','.##....##.','##......##'],
coracao:['.##....##.','####..####','##########','##########','##########','.########.','..######..','...####...','....##....','..........'],
apito:['......####','......####','.#########','##########','###...####','##..#..##.','##.###.##.','##..#..##.','.##...##..','..#####...'],
bandeira:['##........','########..','##########','##.#######','##########','########..','##........','##........','##........','##........'],
trave:['##########','#.#.#.#.##','##.#.#.#.#','#.#.#.#.##','##.#.#.#.#','#........#','#..##....#','#.####...#','#.####...#','#..##....#']};
const MOSN={galo:'O Galo',taca:'A taça',raio:'O raio',camisa:'O manto',coroa:'A coroa do Rei',bola:'A bola',estrela:'A estrela',coracao:'O coração',apito:'O apito',bandeira:'A bandeira',trave:'A trave'};
/* galo grande do bandeirão: # preto, r vermelho, y amarelo, w olho */
const GALAO=['.....rr..............','...rrrrr.........##..','...rrrrrr.......####.','....#####......######','...#######....#######','.yy#w#####...####.###','yyy#######..####.####','...r######..###.####.','...rr#####.###.####..','...rr##############..','....r#############...','.....#############...','.....############....','......##########.....','.......########......','.........###.........','.........y.y.........','........yy.yy........'];
function mosaico(l,cor,cls){const w=l[0].length,h=l.length;let s='';l.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')s+=`<rect x="${x+.06}" y="${y+.06}" width=".88" height=".88" rx=".12" fill="${cor[k]||cor['#']}" style="--d:${(x+y)*22}ms"/>`}));return `<svg class="mosv ${cls||''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`}
