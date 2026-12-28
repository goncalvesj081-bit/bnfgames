/* Save do Mandato gerado numa versão antiga (referência do git), carregado na versão atual e jogado por dois anos.
   Uso: node tests/mandato-migracao.js <ref-git> */
const {chromium}=require('playwright'),{execSync}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const ref=process.argv[2]||'0f97b5b',raiz=path.resolve(__dirname,'..'),d=fs.mkdtempSync(path.join(os.tmpdir(),'mand-'));
execSync(`git archive ${ref} mandato mandato.html bnf-config.js bnf-analytics.js bnf-tela-cheia.js | tar -x -C ${d}`,{cwd:raiz});
(async()=>{const b=await chromium.launch();let falhas=0;
for(const modo of ['carreira','prefeitura','cand']){const p=await b.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
  await p.goto('file://'+d+'/mandato.html#dev&seed=5');
  const s=await p.evaluate(m=>{newGame({modo:m==='carreira'?m:'prefeitura',pn:'Ana',sn:'Lima',fem:1,orig:'prof',part:'farol',uf:'BA',cid:2,ida:36});
    const roda=n=>{for(let i=0;i<n&&S.phase==='game';i++){S.g.pop=[];S.p.img=60;passa()}};
    if(m==='carreira'){while(S.camp.sem<4){S.camp.pop=null;campSem()}}else if(m==='prefeitura')roda(12);else{roda(60);if(S.phase==='bal'){viraCiclo();S.phase='cand'}}return JSON.stringify(S)},modo);
  await p.goto('file://'+raiz+'/mandato.html#dev&seed=5');
  const r=await p.evaluate(s=>{localStorage.setItem(KEY,s);__man.act('continue');const A=JSON.parse(s),B=__man.S,falta=(a,b)=>a&&typeof a==='object'?!b||Object.keys(a).some(k=>falta(a[k],b[k])):a!==b,/* campo novo pode entrar; nada antigo pode sumir ou mudar */perd=Object.keys(A).filter(k=>k!=='sv'&&k!=='seenV'&&falta(A[k],B[k]));const ph=B.phase;
    if(ph==='game')for(let i=0;i<8;i++){S.g.pop=[];S.p.img=60;passa()}
    let meio=0;if(ph==='game'){S.p.con=80;S.g.meio=0;S.g.m=20;S.g.pop=[];meioOferece();if(S.g.pop[0]){meio=S.g.pop[0].ops.length;meioVai(S.g.pop[0].ops.slice(-1)[0]);render()}}
    if(ph==='cand'){iniciaFora(1);foraPath('prof');foraChoose(0);foraNext();foraChoose(0);foraNext();render()}
    if(ph==='camp'){while(S.phase==='camp'){S.camp.pop=null;campSem()}render()}
    return {ph,perd,fim:S.phase,esc:S.esc,sv:S.sv,meio,ano:S.ano,txt:/undefined|NaN/.test(document.getElementById('app').innerText)}},s);
  const mau=er.length||r.perd.length||r.txt||r.sv!==3;if(mau)falhas++;console.log(modo,JSON.stringify(r),er.length?er:'sem erros');await p.close()}
await b.close();fs.rmSync(d,{recursive:true});console.log(falhas?'FALHOU':'OK');process.exit(falhas?1:0)})();
