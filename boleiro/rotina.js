'use strict';
/* BOLEIRO · rotina salva (presets) e jogar várias semanas.
   S.rot = {lst:[{id,n,tr,ac}], on:id|null, sel:'pre'|'meu'}: prontas em ROT_PRE (fixas, sem save) e as do jogador em
   S.rot.lst (até 5, criadas por "Salvar esta semana": treino e compromissos fixos de ACOES feitos na semana, menos a
   imprensa, que abre a coletiva). Com uma rotina ligada, rotTick() aplica treino e compromissos no começo de cada
   semana (no 'end', no 'end2' e no 'proxTemp'), só os que couberem nas horas e na energia; convites ficam por conta
   do jogador. 'end2' joga duas semanas: UI.auto conta as que faltam e rotAuto() (fim do act) continua quando não há
   aviso aberto. */
const ROT_PRE=[{id:'evo',n:'Evoluir',tr:null,ac:['academia','extra','fisio'],d:'Academia, treino extra e fisioterapia.'},
  {id:'eq',n:'Equilibrada',tr:null,ac:['academia','familia','fisio'],d:'Academia, família e fisioterapia.'},
  {id:'des',n:'Descanso',tr:'leve',ac:['familia','fisio'],d:'Família e fisioterapia.'}];
const ROT_FORA=['imprensa'];
const rotS=()=>S.rot||(S.rot={lst:[],on:null});
const rotAll=()=>ROT_PRE.concat(rotS().lst);
const rotAtiva=()=>{const R=rotS();return R.on?rotAll().find(r=>r.id===R.on)||null:null};
function rotTick(){const G=S.g,r=rotAtiva();if(!r||!G||S.phase!=='car'||G.rotW===G.abs)return;G.rotW=G.abs;if(r.tr&&TREINO[r.tr])G.treino=r.tr;r.ac.forEach(k=>{if(ACOES.some(a=>a.k===k))acao(k)})}
function rotinaLiga(id){const R=rotS();R.on=R.on===id?null:id;if(R.on){S.g.rotW=null;rotTick()}}
function rotSalva(){const G=S.g,R=rotS(),ac=ACOES.map(a=>a.k).filter(k=>G.acts[k]&&!ROT_FORA.includes(k));if(!ac.length){toast('Marque na agenda os compromissos fixos da semana e salve de novo.');return}
  if(R.lst.length>=5)R.lst.shift();const n=`${trN(G.treino)} + ${ac.map(k=>ACOES.find(a=>a.k===k).t.toLowerCase()).join(', ')}`;const id='u'+G.abs+'-'+R.lst.length;
  R.lst.push({id,n:'Minha rotina '+(R.lst.length+1),tr:G.treino,ac,d:n});R.on=id;G.rotW=G.abs;toast('Rotina salva e ligada.')}
function rotApaga(id){const R=rotS();R.lst=R.lst.filter(r=>r.id!==id);if(R.on===id)R.on=null}
function rodaSemana(){const G=S.g;if(G.pop.length||S.phase!=='car')return false;UI.open=null;endWeek();snd('apito');toTop();if(S.g.pop.some(p=>p.k==='jogo'&&p.g))snd('gol');rotTick();return true}
function rotAuto(){if(!S||!S.g||S.phase!=='car'){if(UI.auto)UI.auto=0;return}let n=0;while(UI.auto>0&&!S.g.pop.length&&n++<4){UI.auto--;if(!rodaSemana()){UI.auto=0;break}save()}}
function vRot(){const G=S.g,R=rotS(),on=rotAtiva(),hs=r=>r.ac.reduce((s,k)=>s+((ACOES.find(a=>a.k===k)||{}).h||0),0);
  const card=(r,meu)=>`<div class="li"><div class="t"><b>${esc(r.n)}${R.on===r.id?' '+bd('ligada','ok'):''}</b><span>${r.tr?'Treino '+esc(trN(r.tr)).toLowerCase()+' · ':''}${esc(r.d)} · ${hs(r)} h</span></div><div class="row" style="gap:6px;flex-wrap:nowrap">${meu?`<button class="btn sm sec" data-a="rotDel" data-v="${r.id}" title="Apagar">✕</button>`:''}<button class="btn sm ${R.on===r.id?'':'sec'}" data-a="rotOn" data-v="${r.id}">${R.on===r.id?'Desligar':'Usar'}</button></div></div>`;
  return `<div class="pn"><h3>Rotina automática <span>${on?'ligada: '+esc(on.n):'desligada'}</span></h3><details class="tv" style="margin-top:0;border-top:0"${R.on?'':' open'}><summary>${R.on?'Trocar ou desligar a rotina':'Escolher uma rotina'}</summary>
    <p class="xs mu pb" style="margin:0;padding-bottom:4px">Com uma rotina ligada, o treino e os compromissos dela entram sozinhos em toda semana, se couberem nas horas e na energia. Os convites continuam com você.</p>
    ${ROT_PRE.map(r=>card(r,0)).join('')}${R.lst.map(r=>card(r,1)).join('')}
    <div class="pb"><button class="btn sm sec" data-a="rotSave">Salvar esta semana como rotina</button><p class="xs mu" style="margin:6px 0 0">Escolha o treino e marque os compromissos fixos na agenda, depois salve. Até 5 rotinas suas.</p></div></details></div>`}
