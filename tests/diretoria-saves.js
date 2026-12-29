/* Jogos salvos e caso real do Diretoria: salvar, abrir, substituir, apagar, aparelho sem espaço.
   Uso: node tests/diretoria-saves.js [pasta-de-screenshots] */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:900}});let e=0;p.on('pageerror',x=>{e++;console.log('ERR',x.message)});
const O=process.argv[2],foto=(n,o)=>O&&p.screenshot({path:O+'/'+n+'.png',...o}),C=(a,v)=>p.locator(`[data-a=${a}]${v!=null?`[data-v="${v}"]`:''}:visible`).first().click(),T=(n,x)=>{if(!x)e++;console.log(x?'ok  ':'FALHA',n)};
const go=async()=>{await p.goto('about:blank');await p.goto('file://'+require('path').resolve(__dirname,'../diretoria.html')+'#dev&seed=3')};
const cria=async(div,cl)=>{await p.fill('[data-in=nome]','Teste');await C('sdes','real');await C('sdiv',div);const id=await p.evaluate(n=>CLUBES.find(c=>c.n===n).id,cl);await C('clube',id);await foto('setup');await C('start');await p.evaluate(()=>{act('posse')})};
await go();await C('new');await cria('A','Atlético-MG');await p.evaluate(()=>{S.g.pop=[];save();render()});
T('dívida 2,66 bi',await p.evaluate(()=>Math.abs(dividaT()-2.66e9)<1e6));await foto('painel');await C('tab','fin');await foto('fin');
await p.locator('.sfoot [data-a=saves]').click();await C('svS',1);T('espaço 1',await p.evaluate(()=>svIdx()[1].n==='Atlético-MG'));await C('svBack');T('volta ao jogo',await p.evaluate(()=>UI.screen==='game'));
await C('askNew');await C('new');await C('cover');T('voltar da candidatura mantém o mandato',await p.locator('[data-a=continue]').count()===1);
await C('askNew');await C('new');await cria('A','Corinthians');await p.evaluate(()=>{S.g.pop=[];save();render()});
await C('cover');await C('saves');await C('svS',2);await foto('saves');
await C('svL',1);T('pede confirmação',await p.evaluate(()=>meu().n==='Corinthians'));await C('svL',1);T('abriu o Atlético',await p.evaluate(()=>meu().n==='Atlético-MG'&&UI.screen==='game'));
await p.evaluate(()=>{S.g.cx=123e6;save()});await go();await C('saves');await C('svL',1);await C('svL',1);T('espaço não muda com o jogo atual',await p.evaluate(()=>S.g.cx!==123e6));
await p.evaluate(()=>act('saves'));await C('svS',2);await C('svS',2);T('salvar por cima',await p.evaluate(()=>svIdx()[2].n==='Atlético-MG'));await C('svD',2);await C('svD',2);T('apagar',await p.evaluate(()=>!svIdx()[2]&&!localStorage.getItem('diretoria_v1_s2')));
await p.evaluate(()=>{try{localStorage.setItem('lixo','x'.repeat(5242880-JSON.stringify(localStorage).length-60000))}catch(x){}});await p.evaluate(()=>{let n=40000;while(n>100){try{localStorage.setItem('l'+Math.random(),'y'.repeat(n))}catch(x){n=n>>1}}});
await C('svS',3);T('sem espaço avisa',await p.evaluate(()=>/espaço para salvar/.test(UI.toast)&&!svIdx()[3]));
await p.setViewportSize({width:390,height:800});await foto('saves-cel');await C('svBack');await foto('cel');T('sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=391));
await b.close();console.log(e?'FALHOU':'tudo certo');process.exit(e?1:0)})()
