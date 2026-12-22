'use strict';
/* BOLEIRO · Copa do Mundo e Mundial sub-20 completos (formato simplificado), disputados depois da temporada de clubes.
   Copa do Mundo (anos 2030, 2034...): 48 seleções reais, 12 grupos de 4 em turno único, avançam os 2 primeiros e os
   8 melhores terceiros; 16 avos, oitavas, quartas, semifinal e final, tudo em jogo único e campo neutro.
   Mundial sub-20 (anos ímpares): 24 seleções, 6 grupos, avançam os 2 primeiros e os 4 melhores terceiros; oitavas em diante.
   Os jogos do Brasil passam pelo meuJogo quando você é convocado; senão, são simulados como os outros.
   A última edição de cada um fica em G.wc.m e G.wc.s, os campeões em G.wcH. */
const WC_F=['16 avos de final','Oitavas de final','Quartas de final','Semifinal','Final'];
const WC_CFG={m:{n:'Copa do Mundo',ng:12,n3:8,tot:48,nv:3},s:{n:'Mundial sub-20',ng:6,n3:4,tot:24,nv:2}};
const wcOrd=(T,g)=>g.slice().sort((a,b)=>{const x=T[a],y=T[b];return y.p-x.p||(y.gp-y.gc)-(x.gp-x.gc)||y.gp-x.gp||String(a).localeCompare(String(b))});
function bOrd(n){let o=[0];while(o.length<n){const m=o.length*2;o=o.flatMap(x=>[x,m-1-x])}return o}
/* participantes: o Brasil e as seleções mais fortes, com algumas surpresas entre as mais fracas */
function wcIds(k){const C=WC_CFG[k],ix=SELS.map((s,i)=>i).sort((a,b)=>SELS[b][1]-SELS[a][1]||a-b),n=C.tot-1;
  const fix=k==='m'?n-4:Math.round(n*.65),resto=shuffle(ix.slice(fix)).slice(0,n-fix);return ['BRA'].concat(ix.slice(0,fix).concat(resto).map(i=>'s'+i))}
function wcRun(sub,eu){const G=S.g,k=sub?'s':'m',C=WC_CFG[k],pops=[],nome=`${C.n} ${G.ano}`;G.sel.convT=C.nv;
  const ids=wcIds(k),srt=ids.slice().sort((a,b)=>forcaDe(b)-forcaDe(a)),grp=[];for(let i=0;i<C.ng;i++)grp.push([]);
  for(let p=0;p<4;p++)shuffle(srt.slice(p*C.ng,(p+1)*C.ng)).forEach((id,i)=>grp[i].push(id));
  const tab={};ids.forEach(id=>tab[id]={p:0,j:0,v:0,e:0,d:0,gp:0,gc:0});
  const jogo=(h,a,rot,ko)=>{if(eu&&(h==='BRA'||a==='BRA')){const o=h==='BRA'?a:h,r=meuJogo({tipo:'sel',h:'BRA',a:o,rot:`${C.n} · ${rot}`,neu:1,ko:ko?1:0},pops);
      const x=h==='BRA'?r.gh:r.ga,y=h==='BRA'?r.ga:r.gh;return {x,y,w:ko?r.w:null,pen:r.pen?1:0}}
    const [x,y]=placarBase(forcaDe(h),forcaDe(a),1);let w=null,pen=0;if(ko){if(x!==y)w=x>y?h:a;else{pen=1;w=chance(.5+(forcaDe(h)-forcaDe(a))*.01)?h:a}}return {x,y,w,pen}};
  const jg=[];grp.forEach((g,gi)=>rr(g,1).forEach((R,ri)=>R.forEach(([h,a])=>{const r=jogo(h,a,`grupo ${'ABCDEFGHIJKL'[gi]}, ${ri+1}º jogo`,0),A=tab[h],Z=tab[a];
    A.j++;Z.j++;A.gp+=r.x;A.gc+=r.y;Z.gp+=r.y;Z.gc+=r.x;if(r.x>r.y){A.v++;A.p+=3;Z.d++}else if(r.x<r.y){Z.v++;Z.p+=3;A.d++}else{A.e++;Z.e++;A.p++;Z.p++}})));
  const ord=grp.map(g=>wcOrd(tab,g)),by=q=>wcOrd(tab,ord.map(o=>o[q]));const seeds=by(0).concat(by(1),by(2).slice(0,C.n3)),bo=bOrd(seeds.length);
  let ties=[];for(let i=0;i<bo.length;i+=2)ties.push({h:seeds[bo[i]],a:seeds[bo[i+1]]});const f0=sub?1:0,ko=[];let br='Fase de grupos';
  if(seeds.includes('BRA'))br=WC_F[f0];
  for(let f=f0;f<WC_F.length;f++){const rs=ties.map(t=>Object.assign({h:t.h,a:t.a},jogo(t.h,t.a,WC_F[f],1)));ko.push({f,ties:rs});
    const bt=rs.find(t=>t.h==='BRA'||t.a==='BRA');if(bt)br=bt.w==='BRA'?(f===WC_F.length-1?'Campeão':WC_F[f+1]):WC_F[f]+(f===WC_F.length-1?' (vice)':'');
    const nx=rs.map(t=>t.w);ties=[];for(let i=0;i<nx.length;i+=2)ties.push({h:nx[i],a:nx[i+1]})}
  const camp=ko[ko.length-1].ties[0].w;G.wc=G.wc||{};G.wc[k]={ano:G.ano,n:C.n,grp,tab,ko,camp,br,eu:eu?1:0};
  G.wcH=(G.wcH||[]).concat({ano:G.ano,n:C.n,camp:cl(camp).n,br,eu:eu?1:0});
  const ganhou=camp==='BRA';
  if(eu){G.sel.cps.push({n:nome,f:br,sub:sub?1:0});
    if(ganhou){G.tits.push(nome);if(sub)conq('sub20');else{conq('mundial');G.sel.titM++}bump('fama',sub?8:25);bump('moral',20);notic(10,sub?`Brasil campeão do Mundial sub-20 com ${S.p.cam}`:`O Brasil é campeão do mundo! ${S.p.cam} na história`,'Festa no país inteiro.')}
    else bump('fama',sub?1:4)}
  else notic(ganhou?8:5,ganhou?`Brasil campeão: ${nome}`:`${cl(camp).n} conquista a ${nome}`,`O Brasil terminou em: ${br.toLowerCase()}. Você acompanhou de casa.`);
  G.sel.convT=0;return {pops,nome,f:br,camp:cl(camp).n}}
/* compatível com a chamada antiga */
function torneioSel(sub){return wcRun(sub,1)}
const wcProxAno=sub=>{const a=S.g.ano;for(let i=0;i<5;i++){const y=a+i;if(sub?y%2===1:y%4===2)return y}return a};
function vWc(){const G=S.g;let h='';
  const tr=t=>`<div class="tie ${t.h==='BRA'||t.a==='BRA'?'me':''}"><span class="r ${t.w===t.h?'b':''}">${esc(cl(t.h).n)}</span><span class="sc">${t.x}–${t.y}${t.pen?' (pên.)':''}</span><span class="${t.w===t.a?'b':''}">${esc(cl(t.a).n)}</span></div>`;
  ['m','s'].forEach(k=>{const C=WC_CFG[k],W=G.wc&&G.wc[k],px=wcProxAno(k==='s');
    h+=`<div class="pn"><h3>${C.n} <span>${C.tot} seleções · ${C.ng} grupos de 4, avançam os 2 primeiros e os ${C.n3} melhores terceiros · mata-mata em jogo único e campo neutro, depois da temporada de clubes (formato simplificado)</span></h3>`;
    h+=`<div class="pb sm mu">Próxima edição: <b>${px}</b>${px===G.ano?' (no fim desta temporada)':''}. ${k==='m'?'Para ir, você precisa estar na lista da seleção principal na última data FIFA (semana 36).':'Só até os 20 anos: precisa estar na lista da seleção sub-20 na última data FIFA da temporada.'}</div>`;
    if(W){h+=`<div class="sub2">Edição ${W.ano} · campeão: ${esc(cl(W.camp).n)} · Brasil: ${esc(W.br)}${W.eu?' (com você)':''}</div>`;
      h+=W.ko.slice().reverse().map(r=>`<div class="sub2">${WC_F[r.f]}</div><div class="ties">${r.ties.map(tr).join('')}</div>`).join('');
      h+=`<div class="tcg">${W.grp.map((g,i)=>`<div><div class="sub2">Grupo ${'ABCDEFGHIJKL'[i]}</div>${tabRows(W,wcOrd(W.tab,g),2,0)}</div>`).join('')}</div>`}
    h+='</div>'});
  const H=(G.wcH||[]).filter(x=>x.n===WC_CFG.m.n);if(H.length)h+=`<div class="pn"><h3>Campeões da Copa do Mundo</h3><div class="pb sm">${H.slice().reverse().map(x=>`${x.ano}: <b>${esc(x.camp)}</b> · Brasil: ${esc(x.br)}${x.eu?' (com você)':''}`).join('<br>')}</div></div>`;
  return h}
