'use strict';
/* FANÁTICO · base: utilidades, versão, save, som, tema e desenhos */
const VERSION='1.15.0';
const CHANGELOG=[['1.15.0','O Todos contra todos agora também tem os jogos completos: escalação, palavra secreta, quem sou eu, caça-palavras, mosaico e mais, no lugar das perguntas de quatro opções. Cada um resolve o seu tabuleiro no celular, escrevendo, e quem acerta mais e mais rápido faz mais pontos. A última rodada vale o dobro, e dá para escolher o ritmo.'],
['1.14.0','O jogo contra o chat foi refeito: escalação, palavra secreta, quem sou eu, caça-palavras, mosaico e mais, com os dois lados escrevendo ao mesmo tempo. Quem resolve primeiro faz gol. Saíram as cartas e as armadilhas. Todas as telas da live agora ocupam o quadro inteiro, com a câmera sempre no mesmo canto.'],
['1.13.0','A partida contra o chat agora tem estratégia: você escolhe a rodada e guarda quatro cartas (trocar pergunta, chute de longe, apitar e VAR), e o chat vota em armadilhas contra você. Tem bola, gol, reta final e gol de ouro, além de rodadas novas: Mosaico que sobe aos poucos, Palavra secreta, Escalação com um jogador faltando e Linha do tempo. A sua câmera também aparece nela. E chegaram o tutorial e a tela Sobre, em Amigos e mais.'],
['1.12.2','O Fanático ganhou logo: uma bola com o B da BNF no gomo do meio. Na aba do navegador, o B agora é branco.'],
['1.12.1','O Mosaico da torcida ficou maior e colorido: cada cartão sobe com a sua cor, e os dezesseis desenhos foram refeitos. E o Modo Live agora coloca a sua câmera nos jogos normais: escolha o canto e o tamanho e jogue o jogo completo com ela na tela. No computador, cada jogo se ajusta para preencher a tela da transmissão, sem rolagem. Na partida contra o chat, dá para escolher qualquer um dos 160 times, e a do Galo ganhou Quem sou eu?, escalações e grupos.'],
['1.12.0','A Campanha agora tem sete taças e 42 fases: Estadual, Copa do Brasil, Sul-Americana, Brasileirão, Libertadores, Intercontinental e Super Mundial. Quem já estava jogando continua na mesma taça. Na Maratona, sai o nome Final, que confundia: agora está claro que ela só acaba quando acabam as vidas, e aparece a fase que vem depois. O Modo Live ganhou atalho no Início e começa com um toque, sem precisar de sala. E o Mosaico da torcida tem desenhos novos, com uma dica do que está sendo montado: no Galo, o 13, o 71, o manto, o punho de Reinaldo, a luva e a chuteira de São Victor.'],['1.11.1','Certo e errado mais claros: no Duelo, um aviso diz se você acertou e mostra o seu palpite. O vermelho só aparece quando você erra. As respostas dos outros jogos ganharam os sinais de certo e errado.'],['1.11.0','Modo novo: Expedição, com doze clubes misteriosos seguidos, um só estoque de palpites e pistas que vão sumindo. Ranking refeito: mostra o seu lugar, quanto falta para passar o próximo e como se soma. A Campanha dobrou: 30 fases e cinco taças, com Libertadores e Mundial. Quem já estava jogando continua de onde parou. As finais ficaram mais longas. E o Galo ganhou 135 perguntas novas, mais 8 ídolos, 2 tabuleiros e 20 fatos históricos.'],['1.10.0','Terceiro modo no início: Escolher o jogo, com todos os jogos do seu time em cartões.'],['1.9.1','As perguntas da partida são só sobre o seu time. Saíram as do adversário.'],['1.9.0','Jogo novo: a partida. Acertou, a bola avança; errou, o rival avança. Dois modos no início: Jogo rápido, que começa assim que você toca no time, e Campanha, com 15 fases e três taças até o título.'],['1.8.0','Tudo mais organizado: quatro abas embaixo (Início, Clubes, Amigos e Ranking), um botão principal para jogar e a tela do clube dividida em Jogos e Figurinhas.'],['1.7.0','Saem as estrelinhas. A nota de cada jogo agora é o gol: pra fora, gol chorado, gol ou golaço. O progresso continua o mesmo.'],['1.6.0','Maratona: todos os jogos misturados, um emendado no outro, com três vidas. O álbum do Galo passa de 210 perguntas e ganha 18 escalações, 6 ídolos e 5 tabuleiros. No fim de cada jogo, um botão leva direto ao próximo.'],['1.5.0','Nível Raiz: os jogos do álbum com regras duras, sem ajuda e com perguntas bem mais difíceis. E o Caldeirão: três vidas, relógio que encurta, pontos multiplicados e recorde.'],['1.4.1','Pênaltis com cena nova: estádio à noite, gol com profundidade e goleiro que salta de verdade.'],['1.4.0','Todos contra todos: abra uma sala, chame os amigos e dispute quem acerta mais rápido, com pódio no fim. Perguntas novas (Quem sou eu? e Qual é o intruso?) e pênaltis redesenhados.'],['1.3.0','Modo Live: o streamer contra o chat, com salas para o público votar pelo celular e lugar para a câmera. Telas largas no computador.'],['1.2.0','Visual novo, mais limpo e moderno.'],['1.1.0','Ranking online de acertos: semana, geral e por clube.'],['1.0.0','Estreia: 160 clubes no álbum, Atlético-MG completo com oito jogos e o clube misterioso do dia.']];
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
const KEY='fanatico_v1',SAVE_VERSION=6;
const novoSave=()=>({sv:SAVE_VERSION,cl:{},ult:null,som:1,dia:{d:'',ch:[],ok:null},seq:{n:0,d:''},rk:{tk:null,ap:'',torce:'',fila:{},envio:null},lv:{},niv:{},modo:'rap',exp:{run:null,rec:0,n:0},cj:{on:0,p:'td',t:'m',f:1}});
/* sempre aditivo: campo novo entra aqui com valor padrão, nada é apagado nem renomeado */
function migrate(s){const p=novoSave();if(!s||typeof s!=='object')return p;for(const k in p)if(s[k]===undefined||s[k]===null&&p[k]!==null)s[k]=p[k];
  /* até a 1.10 a campanha tinha 15 fases em três taças; a 1.11 passou a 30 em cinco. Quem tinha acabado de fechar a temporada segue para a Libertadores */
  for(const n in s.cl){const m=s.cl[n]&&s.cl[n].cam;if(m&&m.tit&&m.tit.length===3){m.tit.push(0,0);if(m.t>1&&!m.f){m.t--;m.f=18}else m.f=Math.floor(m.f/5)*6+m.f%5}
    /* a 1.12 tem 42 fases em sete: a Sul-Americana entra antes do Brasileirão e a Intercontinental antes do Mundial. Cada um continua na mesma taça */
    if(m&&m.tit&&m.tit.length===5){m.tit.splice(2,0,0);m.tit.splice(5,0,0);m.f+=m.f>=24?12:m.f>=12?6:0}}
  s.sv=SAVE_VERSION;return s}
let S=novoSave();
try{S=migrate(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* progresso de um clube: j[jogo]={e:melhor nota de 0 a 3, n:partidas}, r[jogo]=o mesmo no nível Raiz, cal=recorde do Caldeirão, sq e inv=vitórias seguidas e recorde do Jogo rápido (adv e advA=próximo e último adversário, vq=perguntas já feitas), cam=Campanha, mar e mrun=recorde e corrida em curso da Maratona, u[lista]=itens já vistos. A chave é o nome do clube */
const prog=n=>S.cl[n]=S.cl[n]||{j:{},u:{}};
/* sorteia n itens da lista dando preferência aos que ainda não saíram */
function inedito(nome,lista,arr,n){const p=prog(nome);let u=p.u[lista]||[];const id=x=>arr.indexOf(x);let livres=arr.filter(x=>!u.includes(id(x)));
  if(livres.length<n){const resto=arr.filter(x=>u.includes(id(x)));livres=mix(livres).concat(mix(resto).slice(0,n-livres.length));u=[]}else livres=mix(livres);
  const r=livres.slice(0,n);p.u[lista]=u.concat(r.map(id));salva();return mix(r)}

/* ---------- som ---------- */
let AC=null;
function tom(f,t,d,tipo,v,f2){if(!S.som)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=tipo||'triangle';o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0.0001,a);g.gain.exponentialRampToValueAtTime(v||.12,a+.015);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+d+.02)}catch(e){}}
/* grito de arquibancada: ruído filtrado que cresce e some */
function ruido(d,v){if(!S.som)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),b=n.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),a=AC.currentTime;s.buffer=n;f.type='bandpass';f.frequency.setValueAtTime(600,a);f.frequency.linearRampToValueAtTime(1100,a+d*.35);f.Q.value=.7;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+d*.25);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(f).connect(g).connect(AC.destination);s.start(a)}catch(e){}}
const SOM={ok(){tom(660,0,.1);tom(880,.09,.16)},no(){tom(200,0,.22,'square',.06,120)},tap(){tom(420,0,.04,'sine',.05)},sobe(n){const f=520*2**(Math.min(n,12)/12);tom(f,0,.09);tom(f*1.5,.07,.16)},torcida(v){ruido(1.500,.11*v)},
  gol(){[523,659,784,1047].forEach((f,i)=>tom(f,i*.08,.2))},festa(){[523,659,784,659,784,1047].forEach((f,i)=>tom(f,i*.12,.25))},
  galo(){tom(520,0,.13,'sawtooth',.07,700);tom(620,.16,.13,'sawtooth',.07,820);tom(700,.33,.22,'sawtooth',.08,1050);tom(1050,.56,.6,'sawtooth',.08,430)}};

/* ---------- cores e tema ---------- */
const UFN={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
const REG={Norte:['AC','AP','AM','PA','RO','RR','TO'],Nordeste:['AL','BA','CE','MA','PB','PE','PI','RN','SE'],'Centro-Oeste':['DF','GO','MT','MS'],Sudeste:['ES','MG','RJ','SP'],Sul:['PR','RS','SC']};
const regDe=uf=>Object.keys(REG).find(r=>REG[r].includes(uf));
const lum=h=>{const v=[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const tinta=h=>lum(h)>.36?'#111111':'#FFFFFF';
const BR={n:'Brasil',sg:'BRA',cid:'',uf:'BR',c1:'#006B3F',c2:'#FFCE00',d:'',ano:0,ap:'',mas:'',est:'',pad:'l'};
const clube=n=>n==='Brasil'?BR:CLUBES.find(c=>c.n===n);
const mist2=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const contr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)},sat=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return Math.max(...v)-Math.min(...v)};
/* fundo quase preto com um toque da cor do clube; a cor cheia fica na capa e no destaque */
const HOME={n:'',c1:'#8A8F98',c2:'#FFFFFF',neutro:1};
/* a cor mais viva do clube, clareada só o bastante para aparecer no escuro; clube sem cor viva usa branco */
function destaque(c,f){let a=[c.c1,c.c2].filter(x=>sat(x)>70).sort((x,y)=>(contr(y,f)>=2.1)-(contr(x,f)>=2.1)||sat(y)-sat(x))[0];if(!a)return'#FFFFFF';while(contr(a,f)<2.1)a=mist2(a,'#ffffff',.06);return a}
function tema(c){const st=document.documentElement.style,bg=c.neutro?'#0E0F12':mist2('#0E0F12',c.c1,lum(c.c1)>.5?.03:.09),p2=mist2(bg,'#ffffff',.13),a=c.neutro?'#FFFFFF':destaque(c,p2);
  let h=c.c1;while(lum(h)>.13)h=mist2(h,'#000000',.08);if(lum(h)<.02)h='#34363D';
  const v={c1:c.c1,c2:c.c2,t1:tinta(c.c1),hd:h,bg,p1:mist2(bg,'#ffffff',.06),p2,li:mist2(bg,'#ffffff',.22),ci:mist2(bg,'#ffffff',.68),ac:a,ta:lum(a)>.25?'#111111':'#FFFFFF'};
  for(const k in v)st.setProperty('--'+k,v[k]);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=bg}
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
  return `<svg class="esc" width="${sz}" height="${Math.round(sz*1.13)}" viewBox="0 0 46 52" aria-hidden="true"><clipPath id="${id}"><path d="M3 3h40v23c0 13-9 19-20 24C12 45 3 39 3 26z"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h46v52H0z" fill="${c.c1}"/>${m}<path d="M0 0h46v13H0z" fill="${c.c2}"/></g><path d="M3 3h40v23c0 13-9 19-20 24C12 45 3 39 3 26z" fill="none" stroke="#fff" stroke-width="2"/><text x="23" y="32" text-anchor="middle" font-size="${g}" font-weight="900" font-family="Archivo,Arial,sans-serif" fill="${t}" stroke="${c.c1}" stroke-width="3" paint-order="stroke">${esc(c.sg)}</text></svg>`}
/* camisa genérica com o padrão do clube, com dobras e luz */
let kN=0;
function camisa(c,sz,num){const a=c.c1,b=c.c2,id='k'+(++kN),P={v:[25,45,65].map(x=>`<path d="M${x} 0h10v96h-10z" fill="${b}"/>`).join(''),h:[22,46,70].map(y=>`<path d="M22 ${y}h56v12H22z" fill="${b}"/>`).join(''),d:`<path d="M22 8l16-6 40 62v26z" fill="${b}"/>`,b:`<path d="M22 34h56v9H22zM22 50h56v9H22z" fill="${b}"/>`,t:[24,42,60].map(x=>`<path d="M${x} 0h3v96h-3zM${x+12} 0h3v96h-3z" fill="#fff"/><path d="M${x+3} 0h9v96h-9z" fill="${b}"/>`).join('')}[c.pad]||`<path d="M22 40h4v56h-4zM74 40h4v56h-4z" fill="${b}"/>`;
  const cp='M35 5C28 8 20 10 15 13 11 16 6 28 2 38c5 4 11 7 17 9l5-8c1 18 0 36-1 52 17 3 37 3 54 0-1-16-2-34-1-52l5 8c6-2 12-5 17-9-4-10-9-22-13-25-5-3-13-5-20-8-5 9-25 9-30 0z';
  return `<svg class="camisa" width="${sz}" height="${Math.round(sz*.96)}" viewBox="0 0 100 96" aria-hidden="true"><clipPath id="${id}"><path d="${cp}"/></clipPath><linearGradient id="${id}g"><stop offset=".1" stop-color="#000" stop-opacity=".34"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity=".4"/></linearGradient><g clip-path="url(#${id})"><path d="M0 0h100v96H0z" fill="${a}"/>${P}<path d="M0 0h20l4 40-6 20H0zM100 0H80l-4 40 6 20h18z" fill="${a}"/><path d="M1 36l19 9-2 4L-2 41zM99 36l-19 9 2 4 20-8z" fill="${b}"/><path d="M0 0h100v96H0z" fill="url(#${id}g)"/><path d="M24 39c5 9 7 16 6 27-2-9-5-15-7-18zM76 39c-5 9-7 16-6 27 2-9 5-15 7-18zM36 94c5-9 14-13 26-14-9 4-14 8-17 15z" fill="#000" opacity=".2"/><path d="M20 11l4 29M80 11l-4 29" stroke="#000" stroke-opacity=".25" stroke-width=".7" fill="none"/></g><path d="M34 5.500c5 11 27 11 32 0" fill="none" stroke="${b}" stroke-width="3.200"/><path d="${cp}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>${num?`<text x="50" y="66" text-anchor="middle" font-size="36" font-weight="800" font-family="Archivo,Arial,sans-serif" fill="#fff">${num}</text>`:''}</svg>`}
/* ícones de traço dos jogos */
const IC={ini:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',cam:'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z',gente:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20a6.500 6.500 0 0 1 13 0M16 4.300a3.500 3.500 0 0 1 0 6.500M18.500 14.500a6.500 6.500 0 0 1 3 5.500',fogo:'M12 3c1 4 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.400 2.200-4.500.2 1.400.8 2 1.500 2.200C10 8.500 10.300 5.500 12 3z',raj:'M13 2L5 13.500h6L10 22l9-12.500h-6.500z',pen:'M3 19V5h18v14M3 9h18M8 5v8M16 5v8M12 5v6M12 20a2.500 2.500 0 100-5 2.500 2.500 0 000 5',termo:'M3 8h5v8H3zM9.500 8h5v8h-5zM16 8h5v8h-5zM4.500 19.500h15',tempo:'M12 3v18M12 6h7M12 12H5M12 18h7M12 6h.01',caca:'M10.500 17a6.500 6.500 0 100-13 6.500 6.500 0 000 13M15.500 15.500L21 21M8 10.500h5',mos:'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16',quem:'M12 12a4 4 0 100-8 4 4 0 000 8M4 21c.6-4.500 3.500-6.500 8-6.500s7.400 2 8 6.500',escal:'M4 3h16v18H4zM4 12h16M12 14.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5M9 3v3h6V3M9 21v-3h6v3',con:'M4 4h6v6H4zM14 14h6v6h-6zM10 7h7v7M14 17H7v-7',mist:'M12 3l8 2.500V12c0 4.500-3.500 7.500-8 9-4.500-1.500-8-4.500-8-9V5.500zM9.800 9.500a2.300 2.300 0 114 1.600c-1 .8-1.800 1.200-1.800 2.400M12 16.500h.01',mapa:'M12 21c4.500-5 7-8.300 7-11.500a7 7 0 10-14 0C5 12.700 7.500 16 12 21M12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5',duelo:'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',taca:'M7 4h10v6a5 5 0 01-10 0zM7 6H3.500c0 3.500 1.500 5 3.800 5M17 6h3.500c0 3.500-1.500 5-3.800 5M12 15v4M8 20h8'};
const icone=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
/* a nota de cada jogo (0 a 3 no save) aparece como gol: palavra e o lugar onde a bola foi */
const NOTA=['Pra fora','Gol chorado','Gol','Golaço'];
const golS=n=>{const[x,y]=[[222,30],[52,97],[128,74],[178,33]][n],rede=[...Array.from({length:9},(_,i)=>`M${56+i*16} 20V108`),...Array.from({length:5},(_,i)=>`M40 ${34+i*16}H200`)].join('');
  return `<svg class="golg gl${n}" viewBox="0 0 240 122" aria-hidden="true"><path class="rd" d="${rede}"/><path class="tv" d="M40 110V20H200V110"/><path class="ch" d="M8 110H232"/><g class="bl"><circle cx="${x}" cy="${y}" r="11"/></g></svg>`};
const selo=(n,rz)=>`<span class="selo s${n} ${rz?'rz':''}">${NOTA[n]}</span>`;

/* ---------- desenhos em mosaico (12 x 12, desenhos próprios; cada letra é a cor do cartão em MOC, # é a do clube) ---------- */
const MOS={
galo:['.......r.r..','.......rrr..','gg.....###..','ggg....#.#yy','.ggg..####y.','ggggg.###r..','.gg#######..','..########..','..########..','...######...','....y..y....','...yy.yy....'],
taca:['..yyyyyyyy..','yyywyyyyyyyy','y.ywyyyyyy.y','y.ywyyyyyy.y','yyywyyyyyyyy','..yyyyyyyy..','...yyyyyy...','.....yy.....','.....yy.....','....yyyy....','..nnnnnnnn..','..nnnnnnnn..'],
treze:['..##..#####.','.###.#######','####.##...##','..##......##','..##......##','..##...####.','..##...####.','..##......##','..##......##','..##.##...##','..##.#######','..##..#####.'],
manto:['..#g#..#g#..','gg#g#gg#g#gg','gg#g#gg#g#gg','gg#g#gg#g#gg','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..','..#g#gg#g#..'],
coroa:['r....rr....r','y....yy....y','yy..yyyy..yy','yy..yyyy..yy','yyy.yyyy.yyy','yyyyyyyyyyyy','yyyyyyyyyyyy','yryybyybyyry','yyyyyyyyyyyy','............','yyyyyyyyyyyy','yyyyyyyyyyyy'],
setenta:['#######...##','#######..###','.....##.####','.....##...##','....##....##','....##....##','...##.....##','...##.....##','..##......##','..##......##','..##......##','..##......##'],
punho:['...pp.pp....','pp.pp.pp.pp.','pp.pp.pp.pp.','pp.pp.pp.pp.','ppppppppppp.','qqqqqqqpppp.','qqqqqqqqppp.','.pppppppppp.','..pppppppp..','..gggggggg..','..########..','..gggggggg..'],
luva:['......ee....','...ee.ee.ee.','...ee.ee.ee.','...ee.ee.ee.','ee.eeeeeeee.','ee.eewwwwee.','eeeewwwwwwe.','.eeewwwwwwe.','..eeewwwwee.','...eeeeeeee.','...yyyyyyyy.','...yyyyyyyy.'],
chuteira:['wwwww.......','rrrrr.......','rrrrr.......','rrrrrw......','rrrrrrw.....','rrrwrrrw....','rrrrwrrrw...','rrrrrwrrrrr.','rrrrrrwrrrrr','rrrrrrrrrrrr','gggggggggggg','gg.gg..gg.gg'],
camisa:['..##wwww##..','.####ww####.','############','############','ww.######.ww','...######...','...######...','...######...','...######...','...######...','...######...','...wwwwww...'],
bola:['...wggggw...','..wwwggwww..','.wwwwwwwwww.','gwwww..wwwwg','ggww....wwgg','ggw......wgg','gwww....wwwg','wwww....wwww','wwwwwwwwwwww','.wggwwwwggw.','..gggwwggg..','...ggwwgg...'],
estrela:['.....yy.....','.....yy.....','....yyyy....','....yyyy....','yyyyyyyyyyyy','.yyyyyyyyyy.','..yyyyyyyy..','...yyyyyy...','..yyyyyyyy..','..yyyyyyyy..','.yyyy..yyyy.','.yy......yy.'],
coracao:['..rrr..rrr..','.rrrrrrrrrr.','rrwwrrrrrrrr','rrwrrrrrrrrr','rrrrrrrrrrrr','rrrrrrrrrrrr','rrrrrrrrrrrr','.rrrrrrrrrr.','..rrrrrrrr..','...rrrrrr...','....rrrr....','.....rr.....'],
apito:['........gg..','.......g..g.','........gg..','yyyyyyyyyyy.','yyyyyyyyyyyy','yyy.yyyyyyyy','....yyy..yyy','....yy.oo.yy','....yy.oo.yy','....yyy..yyy','.....yyyyyy.','......yyyy..'],
bandeira:['gg..........','nn####......','nn#########.','nnwwwwwwwwww','nnwwwwwwwwww','nn##########','nn##########','nn...#######','nn.......###','nn..........','nn..........','nn..........'],
trave:['wwwwwwwwwwww','wwwwwwwwwwww','wwg.g..g.gww','ww.g.gg.g.ww','wwg.g..g.gww','ww........ww','ww........ww','ww...##...ww','ww..####..ww','ww..####..ww','ww...##...ww','eeeeeeeeeeee']};
const MOC={'#':'var(--ac)',w:'#F4F5F7',g:'#7D8596',y:'#F5B82E',r:'#E23B3B',b:'#3E7BFA',e:'#23A55A',o:'#F07A24',n:'#9C6B3F',p:'#9A5F3C',q:'#C08358'};
const MOSN={galo:'O Galo',taca:'A taça',treze:'O 13',manto:'O manto',coroa:'A coroa do Rei',setenta:'O 71',punho:'O punho do Rei',luva:'A luva',chuteira:'A chuteira',camisa:'A camisa',bola:'A bola',estrela:'A estrela',coracao:'O coração',apito:'O apito',bandeira:'A bandeira',trave:'A trave'};
/* dica do desenho, mostrada durante o jogo; o álbum completo pode trazer as suas (mosd) */
const MOSD={taca:'Todo time quer erguer uma.',camisa:'O torcedor veste em dia de jogo.',bola:'Sem ela não tem jogo.',estrela:'Fica em cima do escudo de quem foi campeão.',coracao:'É onde o torcedor guarda o time.',apito:'Fica na boca do juiz.',bandeira:'Tremula na arquibancada.',trave:'É ali que a bola tem de entrar.',luva:'O goleiro não joga sem.',chuteira:'O jogador calça antes de entrar.'};
/* galo grande do bandeirão: # preto, r vermelho, y amarelo, w olho */
function mosaico(l,cor,cls){const w=l[0].length,h=l.length;let s='';l.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')s+=`<rect x="${x+.06}" y="${y+.06}" width=".88" height=".88" rx=".12" fill="${cor[k]||cor['#']}" style="--d:${(x+y)*22}ms"/>`}));return `<svg class="mosv ${cls||''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`}
