'use strict';
/* DIRETORIA · clássicos e torneios continentais.
   RIVAIS: clássicos conhecidos (por nome). Só para clube sem nenhum clássico na lista, entra o clube do mesmo estado
   (de preferência na mesma série) com força mais próxima.
   Libertadores e Sul-Americana: formato simplificado do jogo (grupo de 4 em turno e returno, depois mata-mata).
   Os adversários estrangeiros são fictícios. Cotas e prêmios são valores do jogo. */
const RIVAIS=[['Grêmio','Internacional'],['Bahia','Vitória'],['Atlético-MG','Cruzeiro'],['Corinthians','Palmeiras'],['Corinthians','São Paulo'],['Palmeiras','São Paulo'],['Santos','Corinthians'],
  ['Flamengo','Fluminense'],['Flamengo','Vasco'],['Flamengo','Botafogo'],['Vasco','Fluminense'],['Vasco','Botafogo'],['Botafogo','Fluminense'],['Sport','Náutico'],['Sport','Santa Cruz'],['Náutico','Santa Cruz'],
  ['Fortaleza','Ceará'],['Paysandu','Remo'],['Athletico-PR','Coritiba'],['Goiás','Vila Nova'],['Goiás','Atlético-GO'],['Avaí','Figueirense'],['CRB','CSA'],['ABC','América-RN'],['Ponte Preta','Guarani'],
  ['Santos','São Paulo'],['Santos','Palmeiras'],['Atlético-MG','América-MG'],['Cruzeiro','América-MG'],['Vila Nova','Atlético-GO'],['Fortaleza','Ferroviário'],['Ceará','Ferroviário'],['Londrina','Maringá'],
  ['Juventude','Caxias'],['Treze','Campinense'],['Sampaio Corrêa','Moto Club'],['Confiança','Sergipe']];
function rivaisDe(id){const G=S.g,c=G.clubs[id],ids=[];RIVAIS.forEach(([a,b])=>{const o=c.n===a?b:c.n===b?a:null;if(o){const x=G.clubs.find(k=>k.n===o);if(x)ids.push(x.id)}});
  if(!ids.length){const uf=G.clubs.filter(k=>k.id!==id&&k.uf===c.uf).sort((x,y)=>(x.div===c.div?0:1)-(y.div===c.div?0:1)||Math.abs(x.f-c.f)-Math.abs(y.f-c.f)||x.id-y.id)[0];if(uf&&!ids.includes(uf.id))ids.push(uf.id)}return ids}
const classico=adv=>adv!=null&&adv>=0&&rivaisDe(S.g.clube).includes(adv);

/* ---------- Libertadores e Sul-Americana ---------- */
const CONT={lib:{n:'Libertadores',f:[71,80],ent:6e6,vit:1.2e6,ko:[5e6,6e6,8e6,0],camp:9e7,vice:3.5e7},sul:{n:'Sul-Americana',f:[63,73],ent:2e6,vit:4e5,ko:[1.5e6,2e6,3e6,0],camp:3e7,vice:1.2e7}};
const CGW=[7,9,11,13,15,17],CKO=[{n:'Oitavas de final',w:[21,23]},{n:'Quartas de final',w:[27,29]},{n:'Semifinal',w:[32,34]},{n:'Final',w:[37],neutro:1}];
const EXT=[['Deportivo Andino','Equador','#C8102E','#FFFFFF'],['Atlético Pampa','Argentina','#1B4F9C','#FFFFFF'],['Racing del Plata','Argentina','#6CACE4','#FFFFFF'],['Nacional de Montevista','Uruguai','#FFFFFF','#0B2C6B'],
  ['Universitario Austral','Chile','#7A1F2B','#F2E6C9'],['Olimpia del Lago','Paraguai','#111111','#FFFFFF'],['Sporting Cordillera','Peru','#2E7D32','#FFFFFF'],['Club Altiplano','Bolívia','#1565C0','#FFD54F'],
  ['Independiente Sur','Argentina','#B71C1C','#FFFFFF'],['Liga Costeña','Equador','#FFFFFF','#283593'],['Atlético Llanero','Venezuela','#8E24AA','#FFFFFF'],['Cerro Azul','Paraguai','#0D47A1','#C62828'],
  ['Defensores del Río','Uruguai','#5D4037','#FFFFFF'],['Junior Caribe','Colômbia','#D32F2F','#FFFFFF'],['Millonarios del Valle','Colômbia','#1E88E5','#FFFFFF'],['Unión Patagonia','Argentina','#00695C','#FFFFFF']];
const extC=e=>({n:e.n,sg:e.n.split(/\s+/).filter(w=>w.length>2).map(w=>w[0]).join('').slice(0,3),c1:e.c1,c2:e.c2});
function contNova(){const G=S.g,P=G.contProx;G.cont=null;if(!P||P.ano!==G.ano||SEMT()<38){G.contProx=null;return}G.contProx=null;const K=CONT[P.c],ex=shuffle(EXT.slice());
  const grp=[{me:1,n:meu().n,p:0,j:0,gp:0,gc:0}].concat(ex.slice(0,3).map(e=>({n:e[0],pais:e[1],c1:e[2],c2:e[3],f:Math.round(R(K.f[0],K.f[1])),p:0,j:0,gp:0,gc:0})));
  G.cont={c:P.c,ano:G.ano,grp,ko:null,fase:-1,lv:-1,camp:null,pool:ex.slice(3).map(e=>e[0])};
  contPaga(K.ent,`${K.n}: cota de participação`);msg('Secretaria de futebol',`O ${meu().n} está na ${K.n} de ${G.ano}. Fase de grupos nas semanas ${CGW.join(', ')}.`)}
function contPaga(v,t){const G=S.g;if(!v)return;G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);dia(`${t}: ${mi(v)}.`)}
function contSitu(){const C=S.g.cont;if(!C)return '';const K=CONT[C.c];if(C.camp===1)return `Campeão da ${K.n}`;if(C.camp===0)return `Vice-campeão da ${K.n}`;
  if(C.out)return `Eliminado da ${K.n} ${C.out}`;if(C.fase<0){const o=contGrpOrd(),i=o.findIndex(x=>x.me);return `${K.n}: ${i+1}º no grupo`}return `${K.n}: ${CKO[C.fase].n.toLowerCase()}`}
const contGrpOrd=()=>S.g.cont.grp.slice().sort((a,b)=>b.p-a.p||(b.gp-b.gc)-(a.gp-a.gc)||b.gp-a.gp||(a.me?-1:b.me?1:0));
function contProx(){const G=S.g,C=G.cont;if(!C||C.out||C.camp!=null)return null;if(C.fase<0){const i=CGW.findIndex(w=>w>=G.sem);if(i<0)return null;const o=C.grp[1+i%3];return {w:CGW[i],n:o.n,casa:i%2===0,fase:'fase de grupos'}}
  const F=CKO[C.fase],w=F.w.find(x=>x>=G.sem);if(w==null)return null;return {w,n:C.ko.n,casa:F.neutro?null:F.w.indexOf(w)===1,fase:F.n}}
/* placar entre o meu clube e um estrangeiro de força f */
function placarExt(casa,f,neu){const fm=forca(),fh=casa?fm:f,fw=casa?f:fm;const a=placarF(fh+(neu?0:2.5),fw,neu,casa?'h':'w');return casa?a:[a[1],a[0]]}
function contSemana(){const G=S.g,C=G.cont;if(!C||C.out||C.camp!=null)return null;const K=CONT[C.c];
  if(C.fase<0){const i=CGW.indexOf(G.sem);if(i<0)return null;const oi=1+i%3,o=C.grp[oi],casa=i%2===0,[nos,eles]=placarExt(casa,o.f,false);
    const reg=(t,x,y)=>{t.j++;t.gp+=x;t.gc+=y;t.p+=x>y?3:x===y?1:0};reg(C.grp[0],nos,eles);reg(o,eles,nos);
    const ot=[1,2,3].filter(k=>k!==oi),A=C.grp[ot[0]],B=C.grp[ot[1]],[x,y]=placar2(A.f,B.f);reg(A,x,y);reg(B,y,x);
    if(nos>eles)contPaga(K.vit,`${K.n}: prêmio por vitória`);
    if(i===CGW.length-1){const o2=contGrpOrd(),pos=o2.findIndex(t=>t.me);if(pos<2){C.fase=0;C.lv=0;C.ko=contKo(0);contPaga(K.ko[0],`${K.n}: classificação às oitavas`);ef({tor:3,con:2})}else{C.out='na fase de grupos';ef({tor:-2})}}
    return {nos,eles,adv:o,casa,rot:`${K.n} · fase de grupos · jogo ${i+1} de 6`,st:contSitu()}}
  const F=CKO[C.fase],li=F.w.indexOf(G.sem);if(li<0)return null;const casa=F.neutro?false:li===1,[nos,eles]=placarExt(casa,C.ko.f,!!F.neutro);C.ko.j.push([nos,eles]);
  let agg=null;if(li===F.w.length-1){const gn=C.ko.j.reduce((s,x)=>s+x[0],0),ge=C.ko.j.reduce((s,x)=>s+x[1],0),pen=gn===ge,pas=pen?chance(.5):gn>ge;agg={nos:gn,eles:ge,pen,pas,unico:F.w.length===1};
    if(F.neutro){C.camp=pas?1:0;contPaga(pas?K.camp:K.vice,`${K.n}: prêmio de ${pas?'campeão':'vice'}`);if(pas){ef({con:12,tor:12,ves:5});conq(C.c==='lib'?'liberta':'sula');if(C.c==='lib')mundNova()}else ef({tor:2})}
    else if(pas){C.fase++;C.lv=C.fase;C.ko=contKo(C.fase);contPaga(K.ko[C.fase],`${K.n}: classificação à ${CKO[C.fase].n.toLowerCase()}`);ef({tor:2,con:1})}
    else{C.out=F.n==='Semifinal'?'na semifinal':F.n==='Quartas de final'?'nas quartas de final':'nas oitavas de final';ef({tor:-2})}}
  return {nos,eles,adv:(agg&&agg.pas&&!F.neutro?C.hko:C.ko),casa:F.neutro?null:casa,rot:`${K.n} · ${F.n}${F.w.length>1?(li?' · volta':' · ida'):''}`,st:contSitu(),agg}}
function contKo(f){const G=S.g,C=G.cont,K=CONT[C.c],n=C.pool.length?C.pool.shift():pick(EXT)[0],e=EXT.find(x=>x[0]===n);if(C.ko)C.hko=C.ko;
  return {n,pais:e[1],c1:e[2],c2:e[3],f:Math.round(R(K.f[0],K.f[1])+f*1.5),j:[]}}
/* vaga para a temporada seguinte (no fim da temporada, antes da troca de séries) */
function contVaga(res){const G=S.g;let c=null;if(G.copa&&G.copa.camp===G.clube)c='lib';else if(res.div==='A'&&!res.caiu){if(res.pos<=6)c='lib';else if(res.pos<=12)c='sul'}
  if(G.cont&&G.cont.c==='lib'&&G.cont.camp===1)c='lib';G.contProx=c?{c,ano:G.ano+1}:null;res.vaga=c?CONT[c].n:null}
/* cansaço: semana com jogo continental tem chance extra de lesão */
function contDesgaste(){const G=S.g,md=(G.obras||{}).med||0;if(chance(.28-.06*md)){const js=G.ele.filter(j=>!j.les);if(js.length){const j=pick(js);j.les=true;dia(`${j.n} se machucou na sequência de jogos.`)}}}
