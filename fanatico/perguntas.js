'use strict';
/* FANÁTICO · perguntas geradas dos dados dos clubes (valem para os 160). Formato: {t, o:[opções], c:índice certo, w:explicação} */
const RIV=[['Atlético-MG','Cruzeiro'],['Flamengo','Vasco'],['Fluminense','Flamengo'],['Botafogo','Flamengo'],['Corinthians','Palmeiras'],['São Paulo','Corinthians'],['Santos','Corinthians'],['Grêmio','Internacional'],['Bahia','Vitória'],['Athletico-PR','Coritiba'],['Fortaleza','Ceará'],['Sport','Náutico'],['Santa Cruz','Sport'],['Paysandu','Remo'],['Goiás','Vila Nova'],['Atlético-GO','Goiás'],['Avaí','Figueirense'],['CRB','CSA'],['ABC','América-RN'],['Ponte Preta','Guarani'],['Juventude','Caxias'],['Treze','Campinense'],['Confiança','Sergipe'],['Sampaio Corrêa','Moto Club'],['América-MG','Atlético-MG'],['Cruzeiro','Atlético-MG'],['Palmeiras','Corinthians'],['Vasco','Flamengo'],['Manaus','Nacional-AM'],['Anápolis','Anapolina'],['Gama','Brasiliense']];
function rival(c){if(c===BR)return{n:'Resto do Mundo',sg:'RDM',c1:'#3B3F8F',c2:'#FFFFFF',pad:'l',i:'r'};let r=RIV.find(x=>x[0]===c.n);if(r)return clube(r[1]);r=RIV.find(x=>x[1]===c.n);if(r)return clube(r[0]);
  return CLUBES.filter(x=>x!==c).sort((a,b)=>(a.uf===c.uf?0:1)-(b.uf===c.uf?0:1)||km(a,c)-km(b,c))[0]}
/* apelidos usados por mais de um clube: nunca servem de alternativa errada */
const APG=['Galo','Verdão','Colorado','Clube do Povo','Azulão','Esquadrão de Aço','Alvirrubro','Santinha','Leão da Ilha','Rubro','Locomotiva','Gigante','Rubro-Verde','Soberano','Papo','JEC','Belo','Tuba','Fantasma','Peixe','Macaca','Bugre'];
/* segundos mascotes: também estão certos */
const MAS2={Palmeiras:'Periquito','Red Bull Bragantino':'Touro','Nacional-AM':'Águia',Paysandu:'Bicho-papão','Porto Velho':'Maquinista','Nova Iguaçu':'Pantera',CSA:'Marinheiro','Botafogo':'Cachorro',Fluminense:'Cartola',Luverdense:'Ema',Caxias:'Falcão','Volta Redonda':'Operário',Vasco:'Corvo',Londrina:'Caçula Gigante',Anapolina:'Pit bull',Chapecoense:'Índio','Atlético-PI':'Homem'};
const masOk=(c,m)=>{const a=letras(c.mas),b=letras(m);return a.includes(b)||b.includes(a)||(MAS2[c.n]&&letras(MAS2[c.n])===b)};
const alt=(certa,erradas)=>{const o=mix([certa,...erradas]);return{o,c:o.indexOf(certa)}};
const unicos=(l,f,n)=>{const v=[],r=[];for(const x of mix(l)){const k=f(x);if(k&&!v.includes(k)){v.push(k);r.push(k);if(r.length===n)break}}return r};
/* gênero do artigo do clube */
const FEM=['LDU Quito','Inter de Milão','Chapecoense','Ponte Preta','Ferroviária','Portuguesa','Portuguesa-RJ','Inter de Limeira','Juazeirense','Anapolina','Aparecidense','Jataiense','Tuna Luso','URT','Tombense','Desportiva Aracaju'];
const oC=c=>(FEM.includes(c.n)?'a ':'o ')+c.n,doC=c=>'d'+oC(c),OC=c=>(FEM.includes(c.n)?'A ':'O ')+c.n;
const PG={
  ano(c,dur){const o=[];while(o.length<3){const y=c.ano+pick(dur?[-4,-3,-2,-1,1,2,3,4]:[-18,-14,-11,-8,-6,-4,-3,3,4,6,8,11,14,18]);if(y<2026&&y>1885&&!o.includes(String(y)))o.push(String(y))}return{t:`Em que ano nasceu ${oC(c)}?`,...alt(String(c.ano),o),w:`${OC(c)} é de ${c.ano}.`}},
  ap(c){if(!c.ap||letras(c.ap)===letras(c.n))return;return{t:`Qual destes é um apelido ${doC(c)}?`,...alt(c.ap,unicos(CLUBES.filter(x=>x!==c&&x.ap&&!APG.includes(x.ap)&&x.ap!==c.ap&&!letras(x.ap).includes(letras(c.n))),x=>x.ap,3)),w:`${c.ap} é ${oC(c)}.`}},
  mas(c){if(!c.mas)return;return{t:`Qual é o mascote ${doC(c)}?`,...alt(c.mas,unicos(CLUBES.filter(x=>x.mas&&!masOk(c,x.mas)),x=>x.mas,3)),w:`Mascote ${doC(c)}: ${c.mas}.`}},
  est(c){if(!c.est)return;return{t:`Onde ${oC(c)} costuma mandar os jogos?`,...alt(c.est,unicos(CLUBES.filter(x=>x.est&&x.uf!==c.uf&&x.est!==c.est&&!/^Arena [A-Z][a-z]+ense$/.test(x.est)),x=>x.est,3)),w:`Casa ${doC(c)}: ${c.est}.`}},
  cid(c){if(letras(c.n).includes(letras(c.cid)))return;const v=unicos(CLUBES.filter(x=>x.uf===c.uf&&x.cid!==c.cid),x=>x.cid,3);if(v.length<3)v.push(...unicos(CLUBES.filter(x=>x.uf!==c.uf&&regDe(x.uf)===regDe(c.uf)&&!v.includes(x.cid)),x=>x.cid,3-v.length));return{t:`De que cidade é ${oC(c)}?`,...alt(c.cid,v),w:`${OC(c)} é de ${c.cid}, ${UFN[c.uf]}.`}},
  viz(c){const v=CLUBES.filter(x=>x.uf===c.uf&&x!==c&&!/-[A-Z]{2}$/.test(x.n));if(!v.length)return;const r=pick(v);return{t:`Qual destes clubes também é do estado ${doC(c)}?`,...alt(r.n,unicos(CLUBES.filter(x=>x.uf!==c.uf&&!/-[A-Z]{2}$/.test(x.n)),x=>x.n,3)),w:`${r.n} e ${c.n} são de ${UFN[c.uf]}.`}},
  velho(c){const v=CLUBES.filter(x=>x.ano<c.ano&&'ABC'.includes(x.d)),nv=CLUBES.filter(x=>x.ano>c.ano+1&&'ABC'.includes(x.d));if(!v.length||nv.length<3)return;const r=pick(v);return{t:`Qual destes clubes é mais antigo que ${oC(c)}?`,...alt(r.n,unicos(nv,x=>x.n,3)),w:`${r.n} é de ${r.ano}; ${c.n}, de ${c.ano}.`}},
  longe(c){const l=CLUBES.filter(x=>x.uf!==c.uf&&!/-[A-Z]{2}$/.test(x.n)).sort((a,b)=>km(a,c)-km(b,c)),p=pick(l.slice(0,6)),d=km(p,c);return{t:`Qual destas viagens é a mais curta para ${oC(c)}?`,...alt(`${p.n} (${p.cid})`,unicos(l.filter(x=>km(x,c)>d+350),x=>`${x.n} (${x.cid})`,3)),w:`Até ${p.cid} são cerca de ${d} km em linha reta.`}},
  serie(c){if(!c.d)return;return{t:`Em que série ${oC(c)} joga em 2027?`,o:['Série A','Série B','Série C','Série D'],c:'ABCD'.indexOf(c.d),w:`${OC(c)} está na Série ${c.d} de 2027.`}}
};
/* pistas da mais difícil para a mais fácil; juntas, só servem para o clube certo */
const pistas=c=>[`Nasci em ${c.ano}.`,`Meu mascote: ${c.mas}.`,`Meu estado: ${UFN[c.uf]}.`,`Meu apelido: ${c.ap}.`];
/* n perguntas sobre o clube; completa com os vizinhos quando faltam dados */
function geraPerg(c,n,dur){const r=[];for(const k of mix(Object.keys(PG))){const q=PG[k](c,dur);if(q)r.push(q)}
  const viz=mix(CLUBES.filter(x=>x!==c&&x.uf===c.uf)).concat([rival(c)]).filter(x=>x.ano);let g=0;while(r.length<n&&g++<60){const x=viz.length?pick(viz):pick(CLUBES),q=PG[pick(['ap','mas','est','ano'])](x,dur);if(q&&!r.some(z=>z.t===q.t))r.push(q)}return r.slice(0,n)}
function geraVF(c,n){const L=[c,c,c,c,c,...mix(CLUBES.filter(x=>x.uf===c.uf&&x!==c)).slice(0,3)],r=[],v=[];let g=0;while(r.length<n&&g++<200){const x=c===BR?pick(CLUBES.filter(y=>'AB'.includes(y.d))):pick(L),k=pick(['ap','mas','ano','est','cid']);if(v.includes(x.n+k))continue;const q=PG[k](x);if(!q)continue;v.push(x.n+k);
  const ok=RND()<.5,val=ok?q.o[q.c]:q.o[(q.c+1)%4];r.push({t:{ap:`${val} é apelido ${doC(x)}.`,mas:`O mascote ${doC(x)} é: ${val}.`,ano:`${OC(x)} nasceu em ${val}.`,est:`${OC(x)} manda os jogos em casa aqui: ${val}.`,cid:`${OC(x)} é de ${val}.`}[k],ok,w:q.w})}return r}
/* perguntas do Brasil: clubes das Séries A, B e C */
function geraBR(n){const r=[],v=[];while(r.length<n){const c=pick(CLUBES.filter(x=>'AB'.includes(x.d))),k=pick(['ap','mas','est','ano','cid','viz','velho']);if(v.includes(c.n))continue;const q=PG[k](c);if(q){v.push(c.n);r.push(q)}}return r}
/* palavras de 4 a 9 letras tiradas dos dados, com a dica */
const PARA=['ESTADIO','ARENA','CLUBE','PARQUE','SANTO','JOAO','JOSE','LUIZ','TIME'];
function palavras(c){const r=[],add=(txt,d)=>String(txt||'').split(/[\s'’-]+/).forEach(w=>{const l=letras(w);if(l.length>=4&&l.length<=9&&!PARA.includes(l)&&!r.some(x=>x[0]===l)&&!letras(c.n).includes(l))r.push([l,d])});
  add(c.mas,'Mascote '+doC(c));add(c.ap,'Tem no apelido '+doC(c));add(c.est,'Tem no nome do estádio '+doC(c));add(c.cid,'Tem no nome da cidade');const v=rival(c);add(v.n,'Clube vizinho ou rival');add(v.mas,'Mascote '+doC(v));add(v.ap,'Tem no apelido '+doC(v));return r}
