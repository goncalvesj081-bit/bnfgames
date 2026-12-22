'use strict';
/* BOLEIRO · base: utilidades, versão, save, som, nomes, escudos e rostos
   Scripts clássicos compartilham o escopo global (carregados em ordem pelo boleiro.html).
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
const money=x=>(x<0?'−':'')+'R$ '+Math.abs(Math.round(x)).toLocaleString('pt-BR');
const tx=(v,G)=>typeof v==='function'?v(G):v;
const hashS=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
/* ordem embaralhada estável: nunca use sorteio em funções chamadas pelo render() */
const sord=(n,key)=>[...Array(n).keys()].sort((a,b)=>hashS(key+':'+a)-hashS(key+':'+b));
const hpick=(a,key)=>a[hashS(key)%a.length];
const poisson=l=>{let L=Math.exp(-l),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const mi=x=>{const a=Math.abs(x),sg=x<0?'−':'';return a>=1e9?sg+'R$ '+(a/1e9).toFixed(a>=1e10?1:2).replace('.',',')+' bi':a>=1e6?sg+'R$ '+(a/1e6).toFixed(a>=1e8?0:1).replace('.',',')+' mi':a>=1e4?sg+'R$ '+Math.round(a/1e3)+' mil':money(x)};
const pl=(n,s,p)=>n+' '+(n===1?s:(p||s+'s'));

const VERSION='1.13.2',SAVE_VERSION=4,KEY='boleiro_v1',HALL_KEY='boleiro_galeria';
const CHANGELOG=[
  {v:'1.13.2',d:'22/12/2026',t:'Esforço que aparece',i:['O esforço sobe o teto o dobro de antes (até uns 4 pontos por temporada no máximo) e vale até os 23 anos (60% depois dos 21). Limite do esforço: 14 acima do potencial inicial; com as atuações, 18.','No treino da semana, o quadro "Seu teto" mostra quanto o teto subiu na temporada (esforço e atuações) e quanto cada escolha da semana vale por temporada.']},
  {v:'1.13.1',d:'22/12/2026',t:'Atuação sobe o teto',i:['Jogar muito agora sobe o potencial: cada jogo com nota 8,5 ou mais e cada temporada com média alta (7,2, 7,6 e 8,0) puxam o teto para cima, até os 23 anos. O limite de crescimento passou de 10 para 16 pontos acima do potencial inicial para quem joga bem.']},
  {v:'1.13.0',d:'22/12/2026',t:'Rotina salva',i:['Rotina automática no Painel: ligue uma rotina pronta (Evoluir, Equilibrada, Descanso) ou salve a sua semana, e o treino e os compromissos entram sozinhos toda semana.','Botão "2 semanas": joga duas semanas seguidas; os avisos e jogos aparecem entre uma e outra.']},
  {v:'1.12.0',d:'22/12/2026',t:'Defensores, mercado e momentos',i:['Goleiro e defensores: jogos sem sofrer gol contam na temporada, na torcida e no legado. Prêmios novos de Melhor goleiro e Melhor defensor, conquistas Muralha e Xerife, e recorde de jogos sem sofrer gol no clube.','Proposta do maior rival: paga mais, mas a torcida está olhando. Recusar vira festa; aceitar vira traição, com vaia na volta ao estádio antigo.','Negociação: o empresário pode pedir luvas maiores, e você escolhe a cláusula de rescisão (baixa, padrão ou alta).','Volta para casa: a partir dos 32 anos, o clube que te revelou pode chamar você de volta.','Momentos marcantes: estreia, primeiro gol, finais, pênaltis decisivos, títulos e recordes ficam guardados em Carreira › Momentos e aparecem na despedida.','Correção: a faixa do potencial não encolhe mais por cima quando o esforço sobe o teto. O topo da faixa acompanha o teto; com a idade, ela só estreita por baixo.']},
  {v:'1.11.0',d:'22/12/2026',t:'Técnico e companheiros',i:['Cada companheiro tem a sua relação com você e uma personalidade (parceiro, líder, vaidoso, brincalhão, fechado). Amigos ajudam o vestiário; desafetos pesam toda semana.','Parceiro em campo: o amigo de linha com 70 de relação vira a sua dupla. Ele procura você nos lances, você marca e dá passes um pouco mais, e os gols da dupla são contados.','O técnico tem temperamento escondido (orgulhoso, aberto ou frio), que decide a melhor resposta quando ele te cobra em público. Converse com ele para descobrir.','Eventos novos: o preferido do técnico, garoto pedindo conselho, provocação do concorrente, amigo pensando em sair. Agenda nova: churrasco, fazer as pazes e treino de tabelas.','Aba Clube: painel de Relações e a coluna Rel. no elenco.']},
  {v:'1.10.1',d:'22/12/2026',t:'Arrumação geral',i:['Celular: os indicadores do topo cabem na tela em duas linhas e as abas não escondem mais a Análise.','Aba Jogos: competições agrupadas (Brasil, Internacional, Ligas do exterior); em cada competição aparecem só os seus jogos dela, e na do seu clube os 10 últimos com "Ver todos".','Jogo em que você não foi relacionado aparece como "não relacionado" (antes era "fora", que confundia com fora de casa).','Criação mais curta: números de 1 a 30 à mostra, o resto num toque.','Ranking da Estrela Mundial mostra o top 3 e recolhe o resto; craques brasileiros com nome brasileiro; recorde da seleção só aparece depois da estreia.']},
  {v:'1.10.0',d:'22/12/2026',t:'Pós-carreira',i:['Depois de pendurar as chuteiras, escolha o caminho: técnico, comentarista, dirigente ou formador de base.','Seis anos de decisões, cada uma com uma saída segura, uma média e uma ousada, com a chance à mostra. O que você fez em campo ajuda.','Cada caminho tem seis níveis, do auxiliar do sub-20 ao técnico da seleção; o título final vai para a galeria de carreiras.']},
  {v:'1.9.0',d:'22/12/2026',t:'Estrela Mundial e recordes',i:['Troféu Estrela Mundial com ranking: todo fim de temporada sai o top 10 do mundo, com 12 craques fictícios que evoluem, trocam de clube e se aposentam. Você entra na disputa com 15 jogos e força 80.','Recordes do clube: cada clube tem o seu maior artilheiro e o recordista de jogos (nomes fictícios). A aba Clube mostra quanto falta, e o Painel avisa quando você está perto.','Recorde de gols da seleção e conquista Recordista.']},
  {v:'1.8.0',d:'22/12/2026',t:'Copa do Mundo de seleções',i:['Copa do Mundo completa a cada quatro anos (2030, 2034...): 48 seleções reais, 12 grupos e mata-mata desde os 16 avos, com tabela e chave na aba Jogos, opção Copa do Mundo.','Mundial sub-20 completo nos anos ímpares, com 24 seleções.','A Copa acontece mesmo sem você: se não for convocado, acompanha o Brasil de casa. Lista de campeões das edições.','Corrige a conquista do Mundial de Clubes, que tinha o mesmo nome da Copa do Mundo.']},
  {v:'1.7.0',d:'22/12/2026',t:'Champions League',i:['Champions League com 36 clubes reais: 4 da Inglaterra, 4 da Espanha, 4 da Itália e 2 de Portugal pela classificação da temporada anterior, mais 22 de outros países (Bayern, PSG, Ajax, Galatasaray...).','Fase de liga com 8 jogos numa tabela única: 1º ao 8º direto às oitavas, 9º ao 24º no playoff. Mata-mata em ida e volta e final única (formato simplificado).','O campeão representa a Europa na Copa Intercontinental e entra no Mundial de Clubes. Aba Jogos, opção Champions; o Painel diz se você está na zona de vaga.']},
  {v:'1.6.0',d:'22/12/2026',t:'Mundial de Clubes',i:['Copa Intercontinental todo ano, nas semanas 38 a 40: o campeão da Libertadores joga o Dérbi das Américas, o Desafio e a final contra o representante da Europa, sempre em jogo único e campo neutro.','Mundial de Clubes a cada quatro anos (a partir de 2029), no meio da temporada: 32 clubes dos seis continentes, com Bayern, PSG, Al Ahly, Monterrey, Urawa e outros reais.','Tudo na aba Jogos, opção Mundial. Título mundial conta na carreira e dá a conquista "Campeão do mundo".']},
  {v:'1.5.0',d:'22/12/2026',t:'Sul-Americana e lances decisivos',i:['Copa Sul-Americana com 32 clubes reais: seis brasileiros e 26 de nove países da América do Sul.','Quem vai para onde: Libertadores do 1º ao 6º da Série A, mais o campeão da Copa do Brasil (se ele já estiver entre os seis, entra o 7º); Sul-Americana com os seis seguintes. A tabela da Série A mostra as zonas com legenda, e o Painel diz para onde você vai hoje.','Lances decisivos: em finais, mata-matas, copas continentais, clássicos e, às vezes, num jogo comum, você escolhe o que fazer num lance (pênalti, cara a cara, falta, provocação, coxa repuxando, pênalti contra no gol, último lance na defesa).','A chance de dar certo depende das suas valências, da força e da moral; ver os vídeos do adversário ajuda o goleiro e a fisioterapia diminui o risco de lesão. A opção segura rende pouco; a ousada rende muito ou cobra caro.']},
  {v:'1.4.0',d:'22/12/2026',t:'Copa Libertadores',i:['Libertadores com 32 clubes reais: sete brasileiros (os seis primeiros da Série A e o campeão da Copa do Brasil) e 25 de Argentina, Uruguai, Chile, Colômbia, Paraguai, Equador, Peru e Bolívia.','Oito grupos de quatro em ida e volta, mata-mata em ida e volta com pênaltis no empate do agregado e final única em campo neutro (formato simplificado).','Tabela e chaves na aba Jogos, opção Libertadores; os jogos aparecem em Próximos jogos e o título conta na carreira.','O próximo jogo mostra "em casa" ou "fora de casa" ao lado do adversário.']},
  {v:'1.3.0',d:'22/12/2026',t:'Clubes do exterior reais',i:['Inglaterra, Espanha, Itália, Portugal e Arábia Saudita agora têm clubes com nomes reais, como Real Madrid, Liverpool, Juventus, Benfica e Al-Hilal. Escudo genérico, só com as cores; força e elencos são do jogo.','Saves antigos trocam os nomes automaticamente, inclusive nas passagens da carreira.']},
  {v:'1.2.0',d:'21/12/2026',t:'Valências separadas',i:['O treino da semana mostra quatro valências: técnica, físico, tático e finalização (reflexos, no goleiro), cada uma com barra e quanto subiu na temporada.','O foco do treino puxa a valência treinada para cima e as outras recuam um pouco; treino extra, academia e o seu estilo aceleram.','Cada valência pesa no jogo: finalização nos gols, técnica nas assistências, físico em lesões e forma, tático na confiança do técnico, e a da sua posição na nota.']},
  {v:'1.1.2',d:'21/12/2026',t:'Agenda arrumada',i:['A agenda agora vem em três blocos: Treino e corpo, Vida pessoal, e Carreira e imagem. Os convites da semana entram no bloco certo, com a etiqueta "convite".']},
  {v:'1.1.1',d:'21/12/2026',t:'Jogos da base na lista',i:['A aba Jogos mostra "Seus jogos na base": cada partida do sub-20 e dos torneios de tiro curto, com placar, nota, gols e assistências. Os últimos jogos do Painel também mostram os da base enquanto você estiver nela.']},
  {v:'1.1.0',d:'21/12/2026',t:'Teto, camisa e torneios da base',i:[
    'Até os 21 anos o potencial deixa de ser só sorte: treinar sério, academia, treino extra, minutos em campo e uma temporada de nota alta sobem o seu teto; treino leve, festa, cansaço e moral baixa derrubam (até 10 pontos para cima ou 8 para baixo).',
    'No fim de cada temporada até os 21, a comissão técnica diz se o seu teto subiu, caiu ou ficou onde estava.',
    'Número da camisa: escolha o número que você quer na criação. Quem dá é o clube: se a camisa tem dono mais forte, você recebe outra e pode herdar a sua quando o dono sair ou quando você passar ele.',
    'O elenco na aba Clube mostra o número de cada jogador.',
    'Torneios de tiro curto da base: Taça das Promessas (início do ano, clubes de todo o país) e Copa Revelação Sub-20 (meio do ano, clubes da região). 16 clubes, grupos de 4 e mata-mata em seis semanas. Título, vice e destaque ajudam a subir ao profissional.']},
  {v:'1.0.1',d:'21/12/2026',t:'O nome é seu',i:[
    'Agora dá para digitar o primeiro nome, o sobrenome e o nome na camisa. Os botões continuam como sugestão.',
    'Apelido de nome terminado em "ão" corrigido (João vira Joãozinho).']},
  {v:'1.0.0',d:'21/12/2026',t:'Primeira carreira',i:[
    'Comece aos 16 anos na base de um clube real: escolha nome, posição, estado de origem e estilo, e passe na peneira.',
    'Semana a semana: foco de treino, agenda com horas e energia (academia, fisioterapia, festa, redes sociais, família, estudo, imprensa) e o técnico decide se você é titular, reserva ou fica fora.',
    'Jogos com lances e o seu nome: gols, assistências, cartões e nota. Tabela da divisão, Copa do Brasil, artilharia, acesso e rebaixamento.',
    'Força com potencial escondido (o jogo mostra só a faixa provável), forma, moral, relação com o técnico, torcida, vestiário, fama e dinheiro.',
    'Empresário com ética escondida, contratos, renovação, multa e propostas na janela, do Brasil e do exterior, com fato escondido: clube que atrasa salário e promessa vazia de titularidade.',
    'Eventos com escolha e consequência semanas depois: festa na véspera, polêmica nas redes, lesão, briga no treino, mudança de posição, patrocínio e seleção (base e principal, com Copa do Mundo).',
    'Envelhecimento com pico entre 27 e 30 anos, aposentadoria a partir dos 33 (obrigatória aos 40), despedida, legado e galeria de carreiras.']}];
const ROADMAP=[
  {t:'Vida depois da bola',d:'Virar técnico, comentarista ou dirigente depois de pendurar as chuteiras.'},
  {t:'Família',d:'Casamento, filhos e a escolha entre a carreira e quem fica em casa.'},
  {t:'Jogo decisivo',d:'Pênalti na final e lances em que você decide na hora.'}];

/* ---------- save ---------- */
const store={mem:{},set(k,v){try{localStorage.setItem(k,v)}catch(e){this.mem[k]=v}},get(k){try{const r=localStorage.getItem(k);return r===null?(this.mem[k]||null):r}catch(e){return this.mem[k]||null}},del(k){try{localStorage.removeItem(k)}catch(e){}delete this.mem[k]}};
let S=null;
const UI={screen:'cover',tab:'painel',setup:{pg:0,sg:0},modal:null,toast:null,mute:store.get('boleiro_mute')==='1',open:null};
function save(){if(S){S.sv=SAVE_VERSION;store.set(KEY,JSON.stringify(S))}}
/* campo novo entra aqui, de forma aditiva, subindo SAVE_VERSION (nunca apagar, renomear nem trocar IDs) */
function migrate(s){if(!s)return s;s.sv=s.sv||1;
  if(s.sv<2&&s.p){if(s.p.pot0==null)s.p.pot0=s.p.pot;if(s.p.numP==null)s.p.numP=s.p.num}
  /* 1.12.0: jogos sem sofrer gol (car.cs, temp.cs, pass[].cs) e momentos marcantes (g.mom, g.momT; os títulos antigos entram no momIni) */
  if(s.sv<3&&s.g){const G=s.g;if(G.car&&G.car.cs==null)G.car.cs=0;if(G.temp&&G.temp.cs==null)G.temp.cs=0;(G.pass||[]).forEach(p=>{if(p.cs==null)p.cs=0})}
  /* 1.13.0: rotina salva (rot) */
  if(s.sv<4&&!s.rot)s.rot={lst:[],on:null};
  s.sv=SAVE_VERSION;return s}
function load(){try{const r=store.get(KEY);return r?migrate(JSON.parse(r)):null}catch(e){return null}}
/* acertos que precisam do jogo carregado */
function postLoad(){if(!S||!S.g)return;const G=S.g;if(S.p&&!S.p.va)vaIni(S.p);if(G.lgs&&G.sem<LIB_GW[0])CK.forEach(k=>{if(!G[k])contNova(k)});if(G.lgs&&!G.ucl&&G.sem<UCL_LW[0])uclNova();
  /* 1.8.0: conquista do Mundial de Clubes tinha a chave da Copa do Mundo */ if(S.conq&&S.conq.mundial&&!G.sel.titM&&(G.mundH||[]).some(h=>h.lv==='campeão')){S.conq.mundcl=S.conq.mundial;delete S.conq.mundial}
  /* 1.3.0: clubes estrangeiros com nome real; saves antigos trocam nome, sigla e cores pelo id */
  const ex=c=>{const e=c&&c.id>=1000&&EXTC.find(x=>x.id===c.id);if(e){c.n=e.n;c.sg=e.sg;c.c1=e.c1;c.c2=e.c2}};(G.ext||[]).forEach(ex);(G.pass||[]).forEach(ex);if(!G.agenda)agendaNova();if(!G.dia)G.dia=[];if(!G.mom)momIni()}
function hallGet(){try{return JSON.parse(store.get(HALL_KEY)||'[]')}catch(e){return []}}
function hallAdd(r){const h=hallGet();h.unshift(r);store.set(HALL_KEY,JSON.stringify(h.slice(0,30)))}

/* ---------- som ---------- */
let AC=null;
function tone(fa,fb,dur,type,vol,delay){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=AC.currentTime+(delay||0),o=AC.createOscillator(),gn=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fa,n);o.frequency.linearRampToValueAtTime(fb,n+dur);gn.gain.setValueAtTime(vol||.05,n);gn.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(gn);gn.connect(AC.destination);o.start(n);o.stop(n+dur+.02)}catch(e){}}
function snd(t){if(UI.mute)return;
  if(t==='apito'){tone(2600,2500,.18,'square',.025);tone(2600,2500,.5,'square',.025,.25)}
  else if(t==='gol'){[523,659,784,1046].forEach((f,i)=>tone(f,f,.18,'triangle',.06,i*.1))}
  else if(t==='ruim'){tone(300,180,.35,'sawtooth',.03)}
  else if(t==='ok'){tone(660,880,.12,'sine',.05)}
  else tone(500,500,.05,'sine',.03)}

/* ---------- nomes (fictícios) ---------- */
const NOMES=['Lucas','Gabriel','Matheus','Pedro','Rafael','Thiago','Bruno','Felipe','Diego','Vinícius','Caio','Igor','Renan','Wesley','Everton','Douglas','Jefferson','Anderson','Rodrigo','Leandro','Marcos','Júlio','Ícaro','Davi','Samuel','Enzo','Kauã','Breno','Otávio','Henrique','Ryan','Arthur','Heitor','Miguel','João','Luan','Yuri','Alisson','Kaique','Danilo','Paulo','Fábio','Marcelo','Rogério','Wellington','Cauã','Nathan','Erick'];
const SOBRE=['Silva','Souza','Oliveira','Santos','Pereira','Lima','Carvalho','Ferreira','Rodrigues','Almeida','Nascimento','Araújo','Ribeiro','Barbosa','Cardoso','Teixeira','Moura','Correia','Batista','Freitas','Rocha','Dias','Monteiro','Mendes','Cavalcanti','Gomes','Martins','Vieira','Campos','Nogueira','Pinheiro','Macedo','Brandão','Siqueira','Tavares','Duarte'];
const NOMESF=['Ana','Beatriz','Camila','Daniela','Fernanda','Juliana','Larissa','Mariana','Patrícia','Renata','Simone','Tatiane','Letícia','Vanessa','Aline','Cláudia'];
const EXTN=['Mateo','Lorenzo','Hugo','Oliver','Noah','Luca','Marco','Pablo','Álvaro','Tomás','Jonas','Erik','Kenji','Omar','Yusuf','Samir','Liam','Theo','Nico','Adrián'];
const EXTS=['García','Rossi','Martín','Müller','Dubois','Smith','Fernández','Bianchi','López','Novak','Jensen','Hassan','Tanaka','Ricci','Moreau','Costa','Walker','Romero','Kowalski','Haddad'];
const nomeP=()=>pick(NOMES)+' '+pick(SOBRE);
const nomeF=()=>pick(NOMESF)+' '+pick(SOBRE);
const nomeX=()=>pick(EXTN)+' '+pick(EXTS);
/* nomes determinísticos (para telas): mesma chave, mesmo nome */
const hNome=k=>hpick(NOMES,k+'n')+' '+hpick(SOBRE,k+'s');
const hNomeF=k=>hpick(NOMESF,k+'n')+' '+hpick(SOBRE,k+'s');
/* nome de boleiro: Pedro → Pedrinho, Thiago → Thiaguinho, Gabriel → Gabrielzinho */
function diminut(n){n=String(n);if(/ão$/.test(n))return n+'zinho';if(/[ãõ]e$/.test(n))return n.slice(0,-1)+'zinho';if(/go$/.test(n))return n.slice(0,-1)+'uinho';if(/co$/.test(n))return n.slice(0,-2)+'quinho';if(/[oa]$/.test(n))return n.slice(0,-1)+'inho';if(/[áéíóú]$|ão$/.test(n))return n+'zinho';if(/s$/.test(n))return n.slice(0,-1)+'zinho';return n+'zinho'}

/* ---------- escudo e rosto (SVG) ---------- */
function escudo(c,sz){sz=sz||34;if(!c)return '';const sg=(c.sg||c.n.split(/\s+/).map(w=>w[0]).join('').slice(0,3)).toUpperCase();
  return `<svg class="esc" width="${sz}" height="${Math.round(sz*1.15)}" viewBox="0 0 40 46" aria-hidden="true"><path d="M3 4h34v18c0 12-8 18-17 22C11 40 3 34 3 22z" fill="${c.c1}" stroke="#0004" stroke-width="1.5"/><path d="M3 4h34v9H3z" fill="${c.c2}"/><text x="20" y="31" text-anchor="middle" font-size="${sg.length>2?10:12}" font-weight="800" font-family="Barlow Condensed,sans-serif" fill="${c.c2}">${esc(sg)}</text></svg>`}
function face(n,bg){const ini=String(n).split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();const hu=hashS(n)%360;
  return `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${bg||`hsl(${hu},28%,82%)`}"/><circle cx="20" cy="16" r="7" fill="hsl(${25+hashS(n+'p')%20},${30+hashS(n+'s')%25}%,${32+hashS(n+'l')%40}%)"/><path d="M7 36c2-8 8-11 13-11s11 3 13 11" fill="hsl(${hu},45%,35%)"/><text x="20" y="38.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff">${esc(ini)}</text></svg>`}
/* camisa do jogador com o número, nas cores do clube */
function camisa(c,num,sz){sz=sz||44;c=c||{c1:'#1F3A5F',c2:'#FFFFFF'};return `<svg width="${sz}" height="${sz}" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6l-10 7 5 9 5-3v25h20V19l5 3 5-9-10-7c-2 3-5 5-10 5s-8-2-10-5z" fill="${c.c1}" stroke="#0005" stroke-width="1.4"/><path d="M14 6c2 3 5 5 10 5s8-2 10-5" fill="none" stroke="${c.c2}" stroke-width="2.4"/><text x="24" y="36" text-anchor="middle" font-size="15" font-weight="800" font-family="Barlow Condensed,sans-serif" fill="${c.c2}">${esc(num)}</text></svg>`}
