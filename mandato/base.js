'use strict';
/* MANDATO · base: utilidades, versão, save, som, nomes e desenhos
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo mandato.html).
   Mapa do código e regras: CLAUDE.md na raiz do repositório. */
const $=document.getElementById('app');
const DEV=/[#&]dev\b/.test(location.hash);
{const m=location.hash.match(/seed=(\d+)/);if(DEV&&m){let a=(+m[1])>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}}
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hashS=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
/* ordem embaralhada estável: nunca use sorteio em funções chamadas pelo render() */
const sord=(n,key)=>[...Array(n).keys()].sort((a,b)=>hashS(key+':'+a)-hashS(key+':'+b));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const money=x=>(x<0?'−':'')+'R$ '+Math.abs(Math.round(x)).toLocaleString('pt-BR');
const mi=x=>{const a=Math.abs(x),sg=x<0?'−':'';return a>=1e9?sg+'R$ '+(a/1e9).toFixed(1).replace('.',',')+' bi':a>=1e6?sg+'R$ '+(a/1e6).toFixed(a>=1e8?0:1).replace('.',',')+' mi':a>=1e4?sg+'R$ '+Math.round(a/1e3)+' mil':money(x)};
const pl=(n,s,p)=>n+' '+(n===1?s:(p||s+'s'));

const VERSION='1.3.0',SAVE_VERSION=3,KEY='mandato_v1',HALL_KEY='mandato_galeria';
const CHANGELOG=[
  {v:'1.3.0',d:'28/12/2026',t:'Impostos',i:[
    'Prefeito mexe no IPTU e no ISS; governador, no IPVA e no ICMS: baixo, normal ou alto, com uma mudança por ano em cada um.',
    'Cada bairro ou região sente de um jeito, e o painel mostra quem mais sente. Imposto alto no comércio espanta o movimento aos poucos; baixo faz crescer.',
    'Cobrança de grandes devedores: dinheiro de uma vez só, uma vez por ano.']},
  {v:'1.2.0',d:'28/12/2026',t:'Controle do dinheiro',i:[
    'Prefeito e governador veem quanto cada área gasta por mês, em pessoal e em verba, e quanto custa cada nível.',
    'Painel novo "Onde dá para reduzir": a economia e o preço de cada corte, com cargos de confiança, contratos e contratações congeladas.',
    'Prefeito e governador podem usar o caixa para adiantar ou quitar a dívida, em Contas do mês. A parcela e os juros caem no mês seguinte.']},
  {v:'1.1.0',d:'28/12/2026',t:'Deputado e governador',i:[
    'Deputado: emendas para as regiões (com quem executa podendo ser uma roubada), comissões, projetos na Assembleia e fiscalização do governo.',
    'Governador: hospitais, escolas, estradas, água e segurança, obras estaduais, dívida, Assembleia e prefeitos pedindo convênio.',
    'O estado vira um segundo território: oito regiões em volta de cidades reais, cada uma com um prefeito que pesa na eleição.',
    'As eleições estaduais caem dois anos depois das municipais. No meio do mandato, dá para se arriscar a outro cargo: vereador e deputado mantêm a cadeira se perderem; prefeito e governador precisam sair antes.',
    'Duas entradas novas: "Direto na Assembleia" e "Direto no governo", com o estado quebrado.',
    '16 pautas novas com fato escondido, sete eventos e seis conquistas. Carreiras já começadas continuam e podem subir para o estado.']},
  {v:'1.0.0',d:'28/12/2026',t:'Primeiro mandato',i:[
    'Duas entradas: "Carreira completa", da campanha para vereador em diante, ou "Direto na prefeitura", com uma cidade já quebrada.',
    '270 cidades reais dos 27 estados. Políticos, partidos, empresas e valores são fictícios.',
    'Campanha de oito semanas: caminhada nos bairros, rádio, vaquinha, alianças com preço, promessas e debate.',
    'Vereador: atendimento nos bairros, projetos de lei, fiscalização do prefeito e a escolha entre base, independência e oposição.',
    'Prefeito: caixa, folha, dívida, secretários, obras com empreiteira que pode ser uma roubada, projetos na Câmara e risco de cassação.',
    'Pautas com fato escondido: investigar custa tempo, e a consequência pode chegar anos depois, até em outro cargo.',
    'Perdeu a eleição? Rádio, secretaria de um aliado, profissão ou associação do bairro, até a próxima.',
    'Balanço das promessas, despedida em cartões e galeria de carreiras.']}];
const ROADMAP=[
  {t:'Secretário completo',d:'Um mandato inteiro cuidando de uma área, com meta e chefe.'},
  {t:'Brasília',d:'Deputado federal e senador, com emendas maiores e votações nacionais.'},
  {t:'Presidência da Câmara',d:'Disputar o comando da Casa como vereador ou deputado.'}];

/* ---------- save ---------- */
const store={mem:{},set(k,v){try{localStorage.setItem(k,v)}catch(e){this.mem[k]=v}},get(k){try{const r=localStorage.getItem(k);return r===null?(this.mem[k]||null):r}catch(e){return this.mem[k]||null}},del(k){try{localStorage.removeItem(k)}catch(e){}delete this.mem[k]}};
let S=null;
const UI={screen:'cover',tab:'painel',setup:{},modal:null,toast:null,mute:store.get('mandato_mute')==='1',open:null};
function save(){if(S){S.sv=SAVE_VERSION;store.set(KEY,JSON.stringify(S))}}
/* campo novo entra aqui, de forma aditiva, subindo SAVE_VERSION (nunca apagar, renomear nem trocar IDs) */
function migrate(s){if(!s)return s;s.sv=s.sv||1;
  /* 1.1.0: segundo território (o), escala (esc), eleição no meio do mandato (meio), cargos já exercidos (cg) e de qual cargo é a sequência (consecK) */
  if(s.sv<2){s.esc=s.esc||'mun';if(s.o===undefined)s.o=null;if(s.meio===undefined)s.meio=null;if(!s.consecK)s.consecK='pref';if(!s.cg){s.cg={};(s.hist||[]).forEach(h=>s.cg[h.k]=1);if(s.g&&s.g.k)s.cg[s.g.k]=1}}
  /* 1.3.0: impostos em cada território; cortes e contratações congeladas no mandato (1.2.0) */
  if(s.sv<3){[s.c,s.o].forEach(c=>{if(c&&!c.imp)c.imp={a:0,b:0,m:{}}});[s.g,s.meio&&s.meio.g].forEach(g=>{if(g){g.cort=g.cort||{};g.cong=g.cong||0}})}
  s.sv=SAVE_VERSION;return s}
function load(){try{const r=store.get(KEY);return r?migrate(JSON.parse(r)):null}catch(e){return null}}
function hallGet(){try{return JSON.parse(store.get(HALL_KEY)||'[]')}catch(e){return []}}
function hallAdd(r){const h=hallGet();h.unshift(r);store.set(HALL_KEY,JSON.stringify(h.slice(0,30)))}

/* ---------- som ---------- */
let AC=null;
function tone(fa,fb,dur,type,vol,delay){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=AC.currentTime+(delay||0),o=AC.createOscillator(),gn=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fa,n);o.frequency.linearRampToValueAtTime(fb,n+dur);gn.gain.setValueAtTime(vol||.05,n);gn.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(gn);gn.connect(AC.destination);o.start(n);o.stop(n+dur+.02)}catch(e){}}
function snd(t){if(UI.mute||DEV)return;
  if(t==='vit')[523,659,784,1046].forEach((f,i)=>tone(f,f,.2,'triangle',.06,i*.12));
  else if(t==='ruim')tone(300,180,.35,'sawtooth',.03);
  else if(t==='ok')tone(660,880,.12,'sine',.05);
  else tone(500,500,.05,'sine',.03)}

/* ---------- nomes (fictícios) ---------- */
const NOMES=['Lucas','Gabriel','Mateus','Pedro','Rafael','Tiago','Bruno','Felipe','Diego','Caio','Igor','Renan','Everton','Douglas','Anderson','Rodrigo','Leandro','Marcos','Júlio','Davi','Samuel','Otávio','Henrique','Artur','Heitor','Miguel','João','Danilo','Paulo','Fábio','Marcelo','Rogério','Nelson','Geraldo','Osvaldo','Antônio','Sebastião','Valdir'];
const NOMESF=['Ana','Beatriz','Camila','Daniela','Fernanda','Juliana','Larissa','Mariana','Patrícia','Renata','Simone','Tatiane','Letícia','Vanessa','Aline','Cláudia','Rosângela','Marlene','Neuza','Sônia','Helena','Lúcia'];
const SOBRE=['Silva','Souza','Oliveira','Santos','Pereira','Lima','Carvalho','Ferreira','Rodrigues','Almeida','Nascimento','Araújo','Ribeiro','Barbosa','Cardoso','Teixeira','Moura','Correia','Batista','Freitas','Rocha','Dias','Monteiro','Mendes','Cavalcanti','Gomes','Martins','Vieira','Campos','Nogueira','Pinheiro','Macedo','Brandão','Siqueira','Tavares','Duarte'];
const nomeP=f=>pick(f?NOMESF:NOMES)+' '+pick(SOBRE);
const EMP1=['Alvorada','Horizonte','Três Irmãos','Planalto','Boa Obra','Vale Verde','Pedra Firme','Santa Rita','Nova Era','Ipê','Cruzeiro','Bandeirante','Serra Azul','Aroeira'];
const EMP2=['Construções','Engenharia','Serviços','Empreendimentos','Locações'];
const nomeE=()=>pick(EMP1)+' '+pick(EMP2);

/* ---------- desenhos (SVG) ---------- */
function face(n,sz){sz=sz||40;const hu=hashS(n)%360;
  return `<svg class="av" style="width:${sz}px;height:${sz}px" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="hsl(${hu},28%,82%)"/><path d="M12 15c0-6 4-9 8-9s8 3 8 9z" fill="hsl(${hashS(n+'c')%40},30%,${15+hashS(n+'k')%35}%)"/><circle cx="20" cy="16" r="7" fill="hsl(${25+hashS(n+'p')%15},${35+hashS(n+'s')%20}%,${38+hashS(n+'l')%38}%)"/><path d="M12.6 14c1-5 4-7 7.4-7s6.4 2 7.4 7c-4-1-10-3-14.8 0z" fill="hsl(${hashS(n+'c')%40},30%,${15+hashS(n+'k')%35}%)"/><path d="M8 36c2-8 7-11 12-11s10 3 12 11a20 20 0 0 1-24 0z" fill="hsl(${hu},45%,33%)"/></svg>`}
/* brasão genérico da cidade: só cores e iniciais, nunca o brasão oficial */
function brasao(n,sz){sz=sz||40;const a=hashS(n)%360,sg=n.split(/\s+/).filter(w=>w.length>2).map(w=>w[0]).join('').slice(0,3).toUpperCase();
  return `<svg class="esc" width="${sz}" height="${Math.round(sz*1.15)}" viewBox="0 0 40 46" aria-hidden="true"><path d="M3 10h34v14c0 11-8 17-17 21C11 41 3 35 3 24z" fill="hsl(${a},42%,32%)" stroke="#0004"/><path d="M5 10V4h5v3h5V4h10v3h5V4h5v6z" fill="#E2B04A"/><path d="M3 34q17-9 34 0l-5 5q-6 4-12 6-7-3-12-6z" fill="hsl(${(a+150)%360},38%,45%)"/><text x="20" y="27" text-anchor="middle" font-size="${sg.length>2?11:14}" font-weight="800" font-family="Barlow Condensed,sans-serif" fill="#fff">${esc(sg)}</text></svg>`}
