/* DIRETORIA · jogos salvos: o jogo atual continua salvando sozinho em KEY; aqui ficam as cópias que o jogador guarda.
   Cada espaço é uma chave própria (KEY_s1 a KEY_s6) com o save inteiro; KEY_idx guarda só o resumo mostrado na tela. */
const SV_N=6,SV_IDX=KEY+'_idx',svKey=i=>KEY+'_s'+i;
const svIdx=()=>{try{return JSON.parse(store.get(SV_IDX))||{}}catch(e){return {}}};
/* grava direto no aparelho: sem espaço, precisa avisar em vez de fingir que salvou */
function svPoe(k,v){try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch(e){return false}}
function svResumo(s){const G=s.g,c=G?G.clubs[G.clube]:CLUBES[s.escolha];if(!c)return null;
  return {nome:s.nome,n:c.n,sg:c.sg,c1:c.c1,c2:c.c2,div:c.div,ano:G?G.ano:0,sem:G?G.sem:0,cx:G?Math.round(G.cx):0,dv:G?Math.round(G.divs.reduce((t,d)=>t+Math.max(0,d.saldo),0)):0,real:s.real?1:0,fim:s.phase==='fim'?1:0,d:Date.now()}}
const svAtual=()=>{const s=S||load();return s?svResumo(s):null};
function svSalva(i){i=+i;if(!(i>=1&&i<=SV_N))return;if(S)save();const raw=store.get(KEY),m=svAtual();if(!raw||!m){toast('Não há jogo em andamento para salvar.');return}
  const I=svIdx();if(I[i]&&UI.svConf!=='s'+i){UI.svConf='s'+i;return}UI.svConf=null;
  const old=store.get(svKey(i));if(!svPoe(svKey(i),raw)){toast('O aparelho não tem espaço para salvar. Apague um jogo salvo e tente de novo.');return}
  I[i]=m;if(!svPoe(SV_IDX,JSON.stringify(I))){if(old)svPoe(svKey(i),old);else store.del(svKey(i));toast('O aparelho não tem espaço para salvar.');return}
  snd('ok');toast('Jogo salvo no espaço '+i+'.')}
function svAbre(i){i=+i;const raw=store.get(svKey(i));let ok=null;try{ok=JSON.parse(raw)}catch(e){}if(!ok||!ok.sv){toast('Não foi possível ler este jogo salvo.');return}
  if(store.get(KEY)&&UI.svConf!=='l'+i){UI.svConf='l'+i;return}UI.svConf=null;
  if(!svPoe(KEY,raw)){toast('O aparelho não tem espaço para abrir este jogo.');return}delete store.mem[KEY];UI.modal=null;UI.man=null;act('continue');toTop()}
function svApaga(i){i=+i;if(UI.svConf!=='d'+i){UI.svConf='d'+i;return}UI.svConf=null;store.del(svKey(i));const I=svIdx();delete I[i];svPoe(SV_IDX,JSON.stringify(I));toast('Jogo salvo apagado.')}
const svTxt=m=>`${m.fim?'carreira encerrada':m.ano?`${m.ano}, semana ${m.sem} · caixa ${mi(m.cx)} · dívida ${mi(m.dv)}`:'antes da posse'}${m.real?' · caso real':''}`;
function vSaves(){const I=svIdx(),A=svAtual(),cf=UI.svConf;
  const row=(m,t,b)=>`<div class="li svl"><div class="av">${m?escudo(m,30):''}</div><div class="t"><b>${t}</b><span>${m?esc(svTxt(m)):'Espaço vazio'}${m&&m.dt?' · salvo em '+m.dt:''}</span></div><div class="row">${b}</div></div>`;
  let h=`<div style="max-width:760px;margin:0 auto;padding:28px 16px 60px"><div class="ttl"><h1>Jogos salvos</h1><span class="sub">guardados neste aparelho</span></div>`;
  h+=`<div class="pn"><h3>Jogo atual <span>salvo sozinho a cada decisão</span></h3>${A?row(A,esc(A.n)+' · '+esc(A.nome),`<button class="btn sm" data-a="continue">Continuar</button>`):'<div class="empty">Nenhum jogo em andamento.</div>'}</div><div style="height:14px"></div><div class="pn"><h3>Espaços <span>${Object.keys(I).length} de ${SV_N} usados</span></h3>`;
  for(let i=1;i<=SV_N;i++){const m=I[i];if(m)m.dt=new Date(m.d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
    h+=row(m,m?`${i}. ${esc(m.n)} · ${esc(m.nome)}`:`Espaço ${i}`,
      (m?`<button class="btn sm" data-a="svL" data-v="${i}">${cf==='l'+i?'Confirmar: abrir':'Abrir'}</button>`:'')+(A?`<button class="btn sm sec" data-a="svS" data-v="${i}">${cf==='s'+i?'Confirmar: substituir':m?'Salvar por cima':'Salvar aqui'}</button>`:'')+(m?`<button class="btn sm sec" data-a="svD" data-v="${i}">${cf==='d'+i?'Confirmar: apagar':'Apagar'}</button>`:''));
    if(cf==='l'+i&&A)h+=`<div class="alert" style="margin:0 14px 12px">Abrir este jogo substitui o atual (${esc(A.n)}, ${esc(svTxt(A))}). Se quiser guardar o atual, salve num espaço antes.</div>`}
  return h+`</div><p class="xs mu" style="margin:10px 2px">Os jogos ficam no navegador deste aparelho. Limpar os dados do site apaga todos.</p><button class="btn sec full" data-a="svBack">Voltar</button></div>`}
