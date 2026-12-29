'use strict';
/* DIRETORIA · dados: situações novas (1.27.0).
   Acrescenta pautas ao PAUTA, consequências ao FUT, eventos ao EVT, perguntas ao ENTREV, compromissos ao AGP e conquistas ao CONQ.
   No fim do arquivo: a convocação para a seleção (G.selC, j.fora). Carregado depois do academia.js.
   O intervalo do jogo grande fica em diretoria/intervalo.js.
   Empresas, pessoas e valores são fictícios. Nada de sorteio em intro, q, why, t, txt e o. */
const sitPaga=v=>{const G=S.g;G.cx-=v;G.st.desp+=v;G.st.mov.push([G.abs,-v]);return '−'+mi(v)};
const sitEntra=v=>{const G=S.g;G.cx+=v;G.st.rec+=v;G.st.mov.push([G.abs,v]);return '+'+mi(v)};
const sitE=(...x)=>x.filter(Boolean).join(' · ');
/* pauta rara: não volta antes de duas temporadas */
const sitRaro=k=>S.g.used[k]==null||S.g.abs-S.g.used[k]>=70;
const sitDiv=()=>S.g.divs.filter(d=>d.saldo>0&&d.j>0&&d.tp!=='trab').sort((a,b)=>b.saldo-a.saldo)[0]||null;
/* tamanho do lote negociável à vista: até 40% do caixa e nunca mais que a dívida */
const sitLote=d=>Math.min(d.saldo,Math.max(0,S.g.cx)*.4);

Object.assign(PAUTA,{
show:{nome:'Show no estádio',quem:'Comercial',prazo:2,m:['garantia','recorrente'],
  make(c){c.v.C=r5(custoP(.07));c.v.pr=pick(['Palco Maior','Grave Produções','Noite Clara Eventos']);c.hid.piso=chance(.5)},
  intro:c=>`A produtora <b>${esc(c.v.pr)}</b> quer alugar o estádio para dois shows num fim de semana sem jogo em casa. Paga <b>${mi(c.v.C)}</b>. O palco fica em cima do gramado.`,
  inv:[{k:'gra',q:'Perguntar ao agrônomo o que acontece com o gramado',quem:'Agrônomo do estádio',h:1,a:c=>c.hid.piso?'"Vi o projeto deles. Usam piso ventilado, que deixa a grama respirar. Em cinco dias está inteira."':'"Vão pôr chapa de ferro direto na grama. Em dois dias ela cozinha. Vamos jogar um mês na areia."'},
       {k:'out',q:'Ligar para outro estádio que recebeu a produtora',quem:'Administrador de estádio',h:1,a:c=>c.hid.piso?'"Pagaram em dia e devolveram o campo como estava."':'"Pagaram em dia. O gramado, tivemos de trocar metade por nossa conta."'}],
  ops:c=>[{k:'ass',t:'Assinar como está',d:'+'+mi(c.v.C)},{k:'cau',t:'Exigir caução para o gramado, por um valor menor',d:'+'+mi(c.v.C*.8)+' e gramado garantido'},{k:'rec',t:'Recusar: estádio é para futebol',d:'Sem receita'}],
  q(c,k){return c.hid.piso?{ass:1,cau:.8,rec:.3}[k]:{ass:.2,cau:1,rec:.5}[k]},
  run(c,k){if(k==='rec')return {txt:'A produtora levou os shows para outra cidade.',e:ef({ves:1,con:-1})};
    if(k==='cau')return {txt:'Contrato assinado com caução. Se o gramado sofrer, a produtora paga a reforma.',e:sitEntra(r5(c.v.C*.8))};
    if(!c.hid.piso)fut(2,'gramShow',{C:c.v.C,pr:c.v.pr});return {txt:'Duas noites de casa cheia e o dinheiro na conta.',e:sitE(sitEntra(c.v.C),ef({tor:1}))}},
  why:c=>c.hid.piso?'A produtora usava piso ventilado e tinha boa referência. O gramado não corria risco, e a caução só diminuía a receita.':'O palco ia direto sobre a grama. Sem caução, o prejuízo do gramado ficava com o clube; com ela, ficava com quem causou.',
  perder:()=>({txt:'A produtora não esperou e fechou com outro estádio.'})},

mando:{nome:'Vender o mando de campo',quem:'Comercial',prazo:0,cond:G=>{const p=prox();return !!p&&p.casa&&G.sem>=4&&!G.jogoEsp&&!classico(p.adv)},m:['elastic','gov'],
  make(c){const G=S.g,p=prox();c.v.adv=p.adv;c.v.C=r5(publico(G.preco)*G.preco*1.9);c.v.b=r5(publico(G.preco)*G.preco);c.v.cid=pick(['Brasília','Cuiabá','Manaus','Natal'].filter(x=>x!==meu().cid));c.hid.liq=chance(.5)},
  intro:c=>`Um promotor quer levar o jogo em casa contra o <b>${esc(cl(c.v.adv).n)}</b> para uma arena em ${esc(c.v.cid)}. Oferece <b>${mi(c.v.C)}</b>. A renda esperada no nosso estádio é de ${mi(c.v.b)}.`,
  inv:[{k:'jur',q:'Ler o contrato com o jurídico',quem:'Jurídico',h:1,a:c=>c.hid.liq?'"O valor é menos as despesas: arena, voo, hotel e segurança. Sobraria perto de um terço."':'"O valor é livre de despesas e entra antes do jogo."'},
       {k:'tec',q:'Ouvir o técnico',quem:'Técnico',h:1,a:()=>'"Longe da nossa torcida a gente perde força, presidente. Mas entendo se o caixa pedir."'}],
  ops:c=>[{k:'ven',t:'Vender o mando',d:'+'+mi(c.v.C)+' no papel, torcida contra'},{k:'gar',t:'Só com valor garantido e ônibus para os sócios',d:'O promotor pode desistir'},{k:'rec',t:'Jogar em casa',d:'Torcida +2'}],
  q(c,k){return c.hid.liq?{ven:.1,gar:.8,rec:1}[k]:aperto()?{ven:1,gar:.9,rec:.4}[k]:{ven:.6,gar:1,rec:.7}[k]},
  run(c,k){if(k==='rec')return {txt:'O jogo fica no nosso estádio. A torcida agradeceu.',e:ef({tor:2})};
    if(k==='gar'&&c.hid.liq)return {txt:'O promotor não aceitou garantir o valor. O jogo fica em casa.',e:ef({con:1})};
    const v=r5(k==='gar'?c.v.C*.85:c.hid.liq?c.v.C*.33:c.v.C);S.g.mandoV={sem:S.g.sem,ano:S.g.ano,cid:c.v.cid};
    return {txt:k==='gar'?'Valor garantido em contrato e caravana de sócios paga pelo promotor.':c.hid.liq?`Depois das despesas, sobraram ${mi(v)} dos ${mi(c.v.C)} prometidos.`:'Dinheiro na conta. A arquibancada da casa ficou vazia.',e:sitE(sitEntra(v),ef(k==='gar'?{tor:-2}:{tor:-5,ves:-2}))+' · sem mando nesta rodada'}},
  why:c=>c.hid.liq?`O valor anunciado era bruto. Depois das despesas, sobrava menos do que a renda de ${mi(c.v.b)} em casa, e o time ainda perdia o apoio da torcida.`:'O valor era livre de despesas e bem acima da renda em casa. Com o caixa apertado, vender resolvia; com folga, garantir o sócio na viagem era o melhor equilíbrio.',
  perder:()=>({txt:'O promotor levou outro jogo. O nosso fica em casa.'})},

bloqueio:{nome:'Credor pede bloqueio das receitas',quem:'Jurídico',prazo:1,cond:G=>{const d=sitDiv();return !!d&&d.saldo>recM()*2},m:['juros','fluxo','credito'],
  make(c){const d=sitDiv();c.v.d=d.id;c.v.n=d.n;c.v.S=d.saldo;c.v.V=Math.max(1e4,Math.min(r5(recM()*.5),d.saldo));c.hid.erro=chance(.45)},
  intro:c=>`O credor de <b>${esc(c.v.n)}</b> (${mi(c.v.S)}) foi à Justiça pedir o bloqueio de <b>${mi(c.v.V)}</b> das próximas receitas. A bilheteria do domingo pode nem chegar ao caixa.`,
  inv:[{k:'cal',q:'Refazer a conta da dívida com um perito',quem:'Perito contábil',h:2,a:c=>c.hid.erro?'"Eles cobraram juros duas vezes no mesmo período. A dívida está uns 8% acima do certo."':'"A conta deles está correta, até o centavo."'},
       {k:'cre',q:'Ligar para o credor',quem:'Credor',h:1,a:()=>'"Não quero quebrar o clube. Quero ver dinheiro entrando e um papel assinado."'}],
  ops:c=>[{k:'pag',t:'Pagar o valor do bloqueio e encerrar o pedido',d:'−'+mi(c.v.V)+', abatidos da dívida',dis:c=>S.g.cx<c.v.V},{k:'aco',t:'Oferecer 5% da renda dos jogos até o fim da temporada',d:'Sem pagar agora; Conselho −1'},{k:'con',t:'Contestar o cálculo na Justiça',d:'Se a conta estiver certa, piora'}],
  q(c,k){return c.hid.erro?{pag:.4,aco:.5,con:1}[k]:{pag:S.g.cx>c.v.V+folhaM()?1:.5,aco:1,con:.1}[k]},
  run(c,k){const G=S.g,d=G.divs.find(x=>x.id===c.v.d);if(!d||d.saldo<=0)return {txt:'A dívida já tinha sido quitada. O pedido perdeu o sentido.'};
    if(k==='pag'){const v=Math.min(c.v.V,d.saldo);d.saldo-=v;return {txt:`Pagamento feito e pedido retirado. A dívida caiu para ${mi(d.saldo)}.`,e:sitE(sitPaga(v),ef({cre:3}))}}
    if(k==='aco'){const v=Math.min(r5(c.v.V*.5),d.saldo);d.saldo-=v;addPz('Repasse da renda · '+d.n,v,G.abs+8,'avulso');return {txt:`O credor aceitou. O repasse de ${mi(v)} vence em oito semanas e já foi abatido da dívida.`,e:ef({cre:2,con:-1})}}
    if(c.hid.erro){const v=Math.round(d.saldo*.08);d.saldo-=v;return {txt:`O perito provou a cobrança em dobro. A dívida caiu ${mi(v)}, e o bloqueio foi negado.`,e:ef({con:4,cre:1})}}
    const v=Math.min(c.v.V,Math.max(0,G.cx));d.saldo-=Math.min(v,d.saldo);return {txt:`A conta do credor estava certa. O juiz bloqueou ${mi(v)}.`,e:sitE(v?sitPaga(v):'',ef({cre:-5,con:-3}))}},
  why:c=>c.hid.erro?'O cálculo tinha juros cobrados duas vezes. Conferir antes de pagar economizou mais do que qualquer acordo.':'A conta estava certa: contestar só gastava tempo e crédito. O credor queria um compromisso, e o repasse da renda resolvia sem esvaziar o caixa.',
  perder:c=>{const G=S.g,d=G.divs.find(x=>x.id===c.v.d),v=Math.min(c.v.V,Math.max(0,G.cx),d?d.saldo:0);if(d)d.saldo-=v;return {txt:`Sem resposta do clube, o juiz bloqueou ${mi(v)}.`,e:sitE(v?sitPaga(v):'',ef({cre:-5,con:-3}))}}},

mutirao:{nome:'Desconto para pagar à vista',quem:'Financeiro',prazo:2,cond:G=>{const d=sitDiv();return !!d&&G.cx>folhaM()*2.2&&sitLote(d)>2e4},m:['amort','juros','fluxo'],
  make(c){const d=sitDiv();c.v.d=d.id;c.v.n=d.n;c.v.L=r5(sitLote(d));if(c.v.L>d.saldo)c.v.L=Math.floor(d.saldo);c.hid.pressa=chance(.5)},
  intro:c=>`O credor de <b>${esc(c.v.n)}</b> aceita receber à vista, com desconto, um lote de <b>${mi(c.v.L)}</b> da dívida. A proposta dele: pagar <b>${mi(c.v.L*.85)}</b> (15% a menos).`,
  inv:[{k:'mer',q:'Descobrir por que o credor tem pressa',quem:'Financeiro',h:1,a:c=>c.hid.pressa?'"Ele precisa fechar o balanço no mês que vem. Aceitaria bem menos para ver dinheiro já."':'"Pressa nenhuma. Ele oferece o mesmo desconto a todos os clubes, e não negocia."'},
       {k:'flx',q:'Ver se o caixa aguenta',quem:'Financeiro',h:1,a:c=>`"Caixa de ${mi(S.g.cx)} e folha de ${mi(folhaM())} por mês. Pagando, sobram ${mi(S.g.cx-c.v.L*.85)}."`}],
  ops:c=>[{k:'ace',t:'Pagar com 15% de desconto',d:'−'+mi(c.v.L*.85),dis:c=>S.g.cx<c.v.L*.85},{k:'ped',t:'Pedir 35% de desconto',d:'−'+mi(c.v.L*.65)+'. O credor pode desistir',dis:c=>S.g.cx<c.v.L*.65},{k:'gua',t:'Guardar o caixa',d:'A dívida segue como está'}],
  q(c,k){return c.hid.pressa?{ace:.6,ped:1,gua:.2}[k]:{ace:1,ped:.3,gua:.3}[k]},
  run(c,k){const G=S.g,d=G.divs.find(x=>x.id===c.v.d);if(k==='gua')return {txt:'O dinheiro ficou no caixa, e os juros continuaram correndo.'};if(!d||d.saldo<=0)return {txt:'A dívida já tinha sido quitada.'};
    if(k==='ped'&&!c.hid.pressa)return {txt:'O credor riu, agradeceu e retirou a proposta.',e:ef({cre:-1})};
    const L=Math.min(c.v.L,d.saldo),v=Math.round(L*(k==='ped'?.65:.85));d.saldo-=L;if(d.saldo<1)d.saldo=0;return {txt:`O clube pagou ${mi(v)} e abateu ${mi(L)}. Economia de ${mi(L-v)}, fora os juros que não vão mais correr.`,e:sitE(sitPaga(v),ef({cre:3,con:2}))}},
  why:c=>c.hid.pressa?'O credor precisava de dinheiro antes de fechar o balanço. Quem descobre a pressa do outro lado negocia melhor.':'O desconto era padrão e não ia aumentar. Mesmo assim, abater 15% de uma vez rende mais do que deixar o dinheiro parado enquanto os juros correm.',
  perder:()=>({txt:'O prazo do desconto acabou. A dívida segue inteira.'})},

joia16:{nome:'O empresário do garoto da base',quem:'Coordenador da base',prazo:2,cond:G=>(G.bas||[]).some(j=>basJoia(j)),m:['direitos','valoresp'],
  make(c){const j=basL().filter(basJoia).sort((a,b)=>b.pot-a.pot||String(a.id).localeCompare(String(b.id)))[0];c.v.j=j.id;c.v.n=j.n;c.v.ida=j.ida;c.v.L=r5(custoP(.03));c.v.emp=nomeP();c.hid.prop=chance(.5)},
  intro:c=>`${esc(c.v.emp)}, empresário de <b>${esc(c.v.n)}</b>, ${c.v.ida} anos, a maior promessa da base, avisa: "Tem clube grande oferecendo casa para a família. Ou vocês pagam <b>${mi(c.v.L)}</b> de luvas, ou ele vai embora".`,
  inv:[{k:'fam',q:'Conversar com a família sem o empresário',quem:'Família do garoto',h:2,a:c=>c.hid.prop?'"É verdade, doutor. Vieram aqui em casa com o contrato pronto. A gente queria ficar, mas precisa de alguma segurança."':'"Proposta? Que proposta? Meu filho só quer jogar aqui. Isso é coisa do empresário."'},
       {k:'coo',q:'Perguntar ao coordenador quanto vale o garoto',quem:'Coordenador da base',h:1,a:()=>'"É o melhor que temos. Se virar o que eu acho, paga essas luvas dez vezes."'}],
  ops:c=>[{k:'pag',t:'Pagar as luvas pedidas',d:'−'+mi(c.v.L),dis:c=>S.g.cx<c.v.L},{k:'pla',t:'Plano para a família: escola, moradia e contrato por etapas',d:'−'+mi(c.v.L*.35),dis:c=>S.g.cx<c.v.L*.35},{k:'ble',t:'Dizer que ninguém é maior que o clube',d:'Sem custo. Ele pode sair'}],
  q(c,k){return c.hid.prop?{pag:.7,pla:1,ble:0}[k]:{pag:.2,pla:.8,ble:1}[k]},
  run(c,k){const G=S.g,j=basL().find(x=>x.id===c.v.j);if(!j)return {txt:'O garoto já não estava mais na base.'};
    if(k==='pag'){return {txt:`${j.n} fica. O empresário já avisou que volta no ano que vem.`,e:sitE(sitPaga(c.v.L),ef({tor:1}))}}
    if(k==='pla'){j.obs=1;return {txt:`A família aceitou o plano. ${j.n} fica, e a comissão passou a acompanhar o garoto de perto.`,e:sitE(sitPaga(r5(c.v.L*.35)),ef({tor:1,con:2}))}}
    if(c.hid.prop){G.bas=basL().filter(x=>x!==j);return {txt:`${j.n} assinou com outro clube na mesma semana.`,e:ef({tor:-4,con:-3})}}
    return {txt:`Não havia proposta nenhuma. ${j.n} apareceu no treino como sempre, e o empresário sumiu.`,e:ef({con:2})}},
  why:c=>c.hid.prop?'A proposta existia, e a família queria segurança, não luvas. O plano por etapas custava um terço e segurava o garoto.':'Não havia proposta. O empresário testava o clube; pagar abriria a porta para um pedido por ano.',
  perder:c=>{const j=basL().find(x=>x.id===c.v.j);if(j&&c.hid.prop){S.g.bas=basL().filter(x=>x!==j);return {txt:`Sem resposta, ${j.n} assinou com outro clube.`,e:ef({tor:-4,con:-3})}}return {txt:'O empresário não ligou mais. Não havia proposta.'}}},

hacker:{nome:'O sistema do clube foi invadido',quem:'Tecnologia',prazo:1,cond:G=>G.sem>=5&&sitRaro('hacker'),m:['gov','compliance'],
  make(c){c.v.C=r5(custoP(.05));c.hid.bkp=chance(.55)},
  intro:c=>`Os computadores amanheceram travados. Um recado na tela exige <b>${mi(c.v.C)}</b> para devolver o cadastro de ${S.g.soc.toLocaleString('pt-BR')} sócios. Ameaçam publicar tudo.`,
  inv:[{k:'ti',q:'Perguntar se existe cópia de segurança',quem:'Tecnologia',h:1,a:c=>c.hid.bkp?'"Tem cópia completa de ontem, guardada fora da rede. Em dois dias, tudo volta."':'"A última cópia é de oito meses atrás. Alguém desligou a rotina para economizar."'},
       {k:'esp',q:'Consultar uma empresa de segurança digital',quem:'Especialista',h:1,a:()=>'"Metade de quem paga não recebe os dados de volta. E quem paga uma vez entra na lista para a próxima."'}],
  ops:c=>[{k:'pag',t:'Pagar o resgate em silêncio',d:'−'+mi(c.v.C),dis:c=>S.g.cx<c.v.C},{k:'res',t:'Restaurar a cópia e avisar os sócios',d:'Depende da cópia'},{k:'esp',t:'Contratar especialistas e avisar os sócios',d:'−'+mi(c.v.C*.5),dis:c=>S.g.cx<c.v.C*.5},{k:'cal',t:'Não pagar e não contar a ninguém',d:'Torcer para não vazar'}],
  q(c,k){return c.hid.bkp?{pag:.1,res:1,esp:.7,cal:.1}[k]:{pag:.2,res:.4,esp:1,cal:0}[k]},
  run(c,k){const G=S.g;if(k==='pag'){fut(RI(4,8),'vazou',{p:1});return {txt:'O dinheiro foi, e parte dos arquivos voltou. Ninguém fora da sala ficou sabendo. Por enquanto.',e:sitPaga(c.v.C)}}
    if(k==='cal'){fut(RI(2,5),'vazou',{});return {txt:'O clube voltou às planilhas de papel e ninguém disse nada aos sócios.'}}
    if(k==='esp')return {txt:'Os especialistas recuperaram quase tudo e fecharam a porta por onde entraram. Os sócios foram avisados por mensagem.',e:sitE(sitPaga(r5(c.v.C*.5)),ef({con:3,tor:1}))};
    if(c.hid.bkp)return {txt:'Em dois dias o sistema voltou. O aviso aos sócios foi elogiado.',e:ef({con:4,tor:1})};
    const n=Math.round(G.soc*.06);G.soc-=n;return {txt:`A cópia era velha. ${n.toLocaleString('pt-BR')} cadastros se perderam, mas os sócios souberam pelo clube.`,e:ef({con:-1})}},
  why:c=>c.hid.bkp?'Havia cópia de ontem: restaurar custava dois dias, não um resgate. E o sócio precisava saber.':'Sem cópia recente, só quem entende do assunto recuperaria os dados. Pagar a criminosos não garante nada, e esconder dos sócios só adia o problema.',
  perder:()=>{fut(RI(2,5),'vazou',{});return {txt:'Ninguém decidiu nada, e os sócios não foram avisados.',e:ef({con:-2})}}},

suspeito:{nome:'Cartão amarelo sob suspeita',quem:'Integridade',prazo:1,cond:G=>G.sem>=6&&G.ele.filter(j=>!j.base&&!foraJ(j)).length>19,m:['compliance','gov'],
  make(c){const l=S.g.ele.filter(j=>!j.base&&!foraJ(j)&&j.pos!=='GOL').sort((a,b)=>b.ovr-a.ovr).slice(0,14),j=pick(l);c.v.j=j.id;c.v.n=j.n;c.hid.culpa=chance(.5)},
  intro:c=>`Uma empresa que monitora apostas avisou: houve um volume estranho de apostas num cartão amarelo de <b>${esc(c.v.n)}</b>. O lance é bobo, no meio de campo, aos 12 minutos. A imprensa já tem a história.`,
  inv:[{k:'cel',q:'Pedir ao jogador que explique, com o advogado dele',quem:'Jogador e advogado',h:2,a:c=>c.hid.culpa?'Ele olha para o chão. O advogado responde por ele: "Meu cliente prefere não comentar as transferências que recebeu".':'"Presidente, eu entro duro desde os 15 anos. Pode olhar minha conta, meu telefone, tudo." O advogado entrega os extratos.'},
       {k:'vid',q:'Rever os últimos jogos com o analista',quem:'Analista de desempenho',h:1,a:c=>c.hid.culpa?'"Em três jogos ele faz falta sem bola no mesmo pedaço do primeiro tempo. Não parece acaso."':'"É o jeito dele. Leva um cartão a cada três jogos desde que chegou."'}],
  ops:c=>[{k:'afa',t:'Afastar por quatro jogos e colaborar com a apuração',d:'Sem o jogador por 4 semanas'},{k:'def',t:'Defender o jogador com os documentos na mão',d:'Se ele deve, o clube paga junto'},{k:'res',t:'Romper o contrato hoje',d:'Ele sai do elenco'}],
  q(c,k){return c.hid.culpa?{afa:1,def:0,res:.6}[k]:{afa:.5,def:1,res:0}[k]},
  run(c,k){const G=S.g,j=jg(c.v.j);if(!j)return {txt:'O jogador já tinha deixado o clube.'};
    if(k==='afa'){j.fora={ate:G.abs+3,m:'afastado'};if(c.hid.culpa){fut(4,'suspFim',{j:j.id,n:j.n});return {txt:'Jogador afastado e documentos entregues. O clube virou exemplo de como agir.',e:ef({con:4,cre:2})}}return {txt:'A apuração não achou nada. Ele volta em quatro semanas, magoado.',e:ef({con:2,ves:-4})}}
    if(k==='def'){if(c.hid.culpa){fut(3,'suspEsc',{j:j.id,n:j.n});return {txt:`Você disse na coletiva: "Ponho a mão no fogo por ${j.n}".`,e:ef({ves:3})}}return {txt:'Extratos e vídeos na mesa: em dois dias a suspeita foi arquivada. O vestiário viu quem defende o grupo.',e:ef({ves:6,tor:2,con:1})}}
    G.ele=G.ele.filter(x=>x!==j);if(c.hid.culpa)return {txt:'Contrato rompido. A apuração confirmou a suspeita depois, mas o clube perdeu a chance de cobrar o prejuízo.',e:ef({con:3,ves:-2})};
    const v=Math.max(1e4,Math.round(j.sal*8/1e4)*1e4);addPz('Rescisão sem motivo · '+j.n,v,G.abs+6,'avulso');return {txt:`Ele era inocente. O clube vai pagar ${mi(v)} pela rescisão.`,e:ef({ves:-10,con:-4})}},
  why:c=>c.hid.culpa?'Havia transferências sem explicação e um padrão nos vídeos. Afastar e colaborar protegia o clube sem condenar ninguém antes da hora.':'Os extratos estavam limpos e o cartão era o jeito dele de jogar. Com a prova na mão, defender era o certo; romper custaria a rescisão e o vestiário.',
  perder:()=>({txt:'O silêncio do clube virou manchete por três dias.',e:ef({con:-4,tor:-2})})},

calote:{nome:'O comprador não pagou a parcela',quem:'Financeiro',prazo:2,cond:G=>G.st.vendas>0,m:['garantia','credito','valoresp'],
  make(c){c.v.C=r5(Math.min(S.g.st.vendas*.15,recM()*.8));c.v.n=pick(ESTRANG);c.hid.queb=chance(.45)},
  intro:c=>`O <b>${esc(c.v.n)}</b> devia ao clube uma parcela extra de <b>${mi(c.v.C)}</b>, um bônus por metas do jogador que compraram de nós. Venceu ontem, e nada entrou.`,
  inv:[{k:'imp',q:'Procurar notícias sobre o clube comprador',quem:'Imprensa estrangeira',h:1,a:c=>c.hid.queb?'"Estão com três meses de salário atrasado. O dono sumiu. Vão pedir proteção contra os credores."':'"Acabaram de anunciar um atacante caríssimo. Dinheiro eles têm."'},
       {k:'adv',q:'Consultar um advogado que atua lá fora',quem:'Advogado internacional',h:2,a:()=>'"Ganhar, a gente ganha. A questão é se vai sobrar alguma coisa para receber quando a decisão sair."'}],
  ops:c=>[{k:'cob',t:'Cobrar na entidade internacional',d:'Demora, e pode render juros'},{k:'par',t:'Aceitar 60% agora e encerrar',d:'+'+mi(c.v.C*.6)},{k:'esp',t:'Esperar em silêncio',d:'Boa relação'}],
  q(c,k){return c.hid.queb?{cob:.3,par:1,esp:0}[k]:{cob:1,par:.5,esp:.1}[k]},
  run(c,k){if(k==='par')return {txt:'Dinheiro na conta no mesmo dia. Assunto encerrado.',e:sitEntra(r5(c.v.C*.6))};
    if(k==='cob'){fut(RI(8,12),'caloteFim',{q:c.hid.queb,C:c.v.C,n:c.v.n});return {txt:'Cobrança registrada. A decisão sai em alguns meses.'}}
    return {txt:c.hid.queb?'Uma semana depois, o clube comprador entrou em recuperação. A parcela virou pó.':'Eles perceberam que ninguém ia cobrar.',e:ef({con:-4})}},
  why:c=>c.hid.queb?'O comprador estava quebrando. 60% na mão valiam mais que 100% de um clube sem dinheiro.':'O comprador tinha dinheiro e apostava no seu silêncio. A cobrança formal trazia o valor inteiro, com juros.',
  perder:()=>({txt:'Ninguém cobrou, e a parcela caiu no esquecimento.',e:ef({con:-4})})},

documentario:{nome:'Câmeras no vestiário',quem:'Marketing',prazo:2,cond:()=>sitRaro('documentario'),m:['garantia','gov'],
  make(c){c.v.C=r5(custoP(.06));c.v.pr=pick(['Lente Aberta','Plano Sequência','Estúdio Marquise']);c.hid.corte=chance(.5)},
  intro:c=>`A produtora <b>${esc(c.v.pr)}</b> quer gravar uma série sobre a temporada: câmeras no vestiário, no ônibus e na sua sala. Paga <b>${mi(c.v.C)}</b>.`,
  inv:[{k:'jur',q:'Procurar no contrato quem decide o corte final',quem:'Jurídico',h:1,a:c=>c.hid.corte?'"A palavra final é só deles. Se filmarem uma briga, vai ao ar."':'"O clube assiste antes e pode vetar cenas. Está escrito."'},
       {k:'cap',q:'Consultar o capitão',quem:'Capitão',h:1,a:()=>'"Se alguém olhar as cenas antes, o grupo topa. Sem isso, ninguém vai falar nada no vestiário."'}],
  ops:c=>[{k:'ass',t:'Assinar como está',d:'+'+mi(c.v.C)},{k:'vet',t:'Só com direito de veto e sem câmera no vestiário',d:'+'+mi(c.v.C*.6)},{k:'rec',t:'Recusar',d:'Vestiário +1'}],
  q(c,k){return c.hid.corte?{ass:0,vet:1,rec:.6}[k]:{ass:1,vet:.7,rec:.3}[k]},
  run(c,k){if(k==='rec')return {txt:'A série vai ser sobre outro clube.',e:ef({ves:1})};
    if(k==='vet')return {txt:'Contrato ajustado. A série terá os treinos, a torcida e a sua sala.',e:sitE(sitEntra(r5(c.v.C*.6)),ef({tor:2}))};
    fut(RI(8,14),c.hid.corte?'docRuim':'docBom',{});return {txt:'As câmeras chegam na segunda-feira.',e:sitE(sitEntra(c.v.C),ef({ves:-1}))}},
  why:c=>c.hid.corte?'Sem direito de veto, qualquer discussão do vestiário iria ao ar. A receita menor comprava o controle da imagem do clube.':'O contrato já dava ao clube o direito de assistir antes e vetar. Pedir mais só reduzia o valor.',
  perder:()=>({txt:'A produtora fechou com outro clube.'})},

material:{nome:'Quem vai fazer a camisa',quem:'Comercial',prazo:2,cond:G=>G.sem>=8&&sitRaro('material'),m:['recorrente','valoresp'],
  make(c){c.v.F=r5(custoP(.09));c.v.a=pick(['Listra Sport','Veloz','Arquibancada Wear']);c.v.b=pick(['Costura Nobre','Malha 12','Traço Esportivo']);c.hid.vende=chance(.5)},
  intro:c=>`Duas propostas para o material esportivo da temporada. A <b>${esc(c.v.a)}</b> paga <b>${mi(c.v.F)}</b> fixos agora. A <b>${esc(c.v.b)}</b> não paga nada adiantado, mas dá ao clube uma parte de cada camisa vendida, com acerto em três meses.`,
  inv:[{k:'loj',q:'Conferir as vendas da loja nos últimos anos',quem:'Loja do clube',h:1,a:c=>c.hid.vende?`"Vendemos muito mais do que a fornecedora antiga declarava. Pelas minhas contas, a parte do clube passaria de ${mi(c.v.F*1.6)}."`:`"A camisa encalha, presidente. A parte do clube não chegaria a ${mi(c.v.F*.45)}."`},
       {k:'tor',q:'Mostrar os dois modelos a um grupo de sócios',quem:'Sócios',h:1,a:c=>`"Os dois são bonitos. O da ${c.v.b} é mais caro."`}],
  ops:c=>[{k:'fix',t:'Valor fixo agora',d:'+'+mi(c.v.F)},{k:'pct',t:'Parte das vendas',d:'Recebe em três meses'},{k:'mis',t:'Pedir metade fixo e metade em vendas',d:'+'+mi(c.v.F*.5)+' agora'}],
  q(c,k){return c.hid.vende?{fix:.5,pct:1,mis:.8}[k]:{fix:1,pct:.2,mis:.6}[k]},
  run(c,k){const v=c.v.F*(c.hid.vende?1.6:.45);if(k!=='fix')fut(12,'royalt',{v:r5(v*(k==='mis'?.5:1)),ok:c.hid.vende});
    if(k==='pct')return {txt:`A ${c.v.b} assume o material. O acerto das vendas chega em três meses.`,e:ef({tor:1})};
    return {txt:k==='fix'?`A ${c.v.a} assume o material e já depositou.`:'Meio a meio: um pedaço agora, outro conforme a loja vender.',e:sitEntra(k==='fix'?c.v.F:r5(c.v.F*.5))}},
  why:c=>c.hid.vende?'A loja vendia muito mais do que se dizia: ficar com parte das vendas rendia mais que o fixo.':'A camisa encalhava. O valor fixo passava o risco das vendas para a fornecedora.',
  perder:c=>({txt:`Sem escolha, o clube renovou com a fornecedora antiga por menos.`,e:sitEntra(r5(c.v.F*.4))})},

denuncia:{nome:'Denúncia no canal interno',quem:'Recursos humanos',prazo:1,m:['gov','conflito'],
  make(c){c.v.n=nomeP();c.hid.verd=chance(.6)},
  intro:c=>`Três mensagens anônimas acusam <b>${esc(c.v.n)}</b>, gerente do CT e homem de confiança de dois conselheiros, de humilhar funcionários e cobrar parte do salário deles.`,
  inv:[{k:'fun',q:'Ouvir funcionários, com garantia de sigilo',quem:'Funcionários do CT',h:2,a:c=>c.hid.verd?'Quatro pessoas contam a mesma história, com datas. Uma delas mostra os comprovantes.':'Ninguém confirma nada. Dois contam que ele cortou horas extras falsas no mês passado e ganhou inimigos.'},
       {k:'cv',q:'Sondar os conselheiros que o indicaram',quem:'Conselheiros',h:1,a:()=>'"Isso é intriga. Se mexer com ele, mexe com a gente."'}],
  ops:c=>[{k:'apu',t:'Afastar com salário e abrir apuração externa',d:'−'+mi(custoP(.004))},{k:'dem',t:'Demitir na hora',d:'Conselho −2'},{k:'arq',t:'Arquivar por falta de prova',d:'Conselho +1'}],
  q(c,k){return c.hid.verd?{apu:1,dem:.6,arq:0}[k]:{apu:1,dem:0,arq:.5}[k]},
  run(c,k){if(k==='apu'){const e=sitPaga(custoP(.004));return c.hid.verd?{txt:'A apuração confirmou tudo. Ele saiu por justa causa, e o dinheiro voltou aos funcionários.',e:sitE(e,ef({con:3,ves:3}))}:{txt:'A apuração mostrou que a denúncia era vingança. Ele voltou ao cargo de cabeça erguida.',e:sitE(e,ef({con:3}))}}
    if(k==='dem')return c.hid.verd?{txt:'Os funcionários respiraram aliviados. Os padrinhos dele, não.',e:ef({con:-2,ves:2})}:{txt:'Ele provou a inocência e cobrou a injustiça em público.',e:ef({con:-6})};
    if(c.hid.verd)fut(RI(5,9),'denEsc',{n:c.v.n});return {txt:'Caso arquivado.',e:ef({con:1})}},
  why:c=>`${c.hid.verd?'A denúncia era verdadeira, com datas e comprovantes.':'A denúncia era vingança por um corte de horas extras falsas.'} A apuração externa protege quem denuncia e também quem é acusado sem culpa.`,
  perder:c=>{if(c.hid.verd)fut(RI(4,7),'denEsc',{n:c.v.n});return {txt:'A denúncia ficou na gaveta.',e:ef({con:-1})}}}
});

Object.assign(FUT,{
  gramShow(d){const v=r5(d.C*.45);return {t:'O gramado morreu',txt:`A chapa de ferro do palco queimou a grama. A ${d.pr} diz que o contrato não fala em gramado. A troca custou ${mi(v)}, e o time jogou semanas num campo ruim.`,e:sitE(sitPaga(v),ef({ves:-4,tor:-3}))}},
  vazou(d){const G=S.g,n=Math.round(G.soc*.08);G.soc-=n;return {t:'Os dados dos sócios vazaram',txt:`O cadastro apareceu à venda na internet${d.p?', mesmo com o resgate pago':''}. Os sócios souberam pela imprensa, e ${n.toLocaleString('pt-BR')} cancelaram o plano.`,e:ef({con:-7,tor:-4,cre:-2})}},
  suspFim(d){const G=S.g,j=jg(d.j);if(!j)return null;G.ele=G.ele.filter(x=>x!==j);const v=Math.max(1e4,Math.round(j.sal*3/1e4)*1e4);return {t:'Suspeita confirmada',txt:`${d.n} admitiu ter recebido para levar o cartão. O contrato foi rompido, e a multa ficou com o clube, que tinha colaborado desde o início.`,e:sitE(sitEntra(v),ef({con:2}))}},
  suspEsc(d){const G=S.g;G.ele=G.ele.filter(x=>x.id!==d.j);return {t:'A mão no fogo queimou',txt:`${d.n} confessou o esquema e foi suspenso do futebol. A sua frase na coletiva passou em todos os telejornais.`,e:ef({con:-10,tor:-6,ves:-3,cre:-3})}},
  caloteFim(d){if(d.q)return {t:'Vitória sem dinheiro',txt:`O clube ganhou a cobrança contra o ${d.n}, que já tinha quebrado. Recebeu só uma pequena parte.`,e:sitEntra(r5(d.C*.12))};return {t:'Parcela recebida',txt:`O ${d.n} foi condenado a pagar tudo, com juros, e depositou no mesmo dia.`,e:sitE(sitEntra(r5(d.C*1.15)),ef({con:2}))}},
  docRuim(){return {t:'A série estreou',txt:'O primeiro episódio abre com a pior briga do vestiário no ano. O elenco descobriu pela televisão.',e:ef({ves:-9,con:-3,tor:-2})}},
  docBom(){const G=S.g,n=Math.round(G.soc*.05+300);G.soc+=n;return {t:'A série estreou',txt:`O roupeiro virou celebridade, e o episódio da base fez muita gente chorar. ${n.toLocaleString('pt-BR')} novos sócios.`,e:ef({tor:5,ves:2})}},
  royalt(d){return {t:'Acerto das camisas',txt:d.ok?`As camisas esgotaram duas vezes. A parte do clube: ${mi(d.v)}.`:`A camisa encalhou nas prateleiras. A parte do clube: ${mi(d.v)}.`,e:sitEntra(d.v)}},
  denEsc(d){return {t:'A denúncia que você arquivou',txt:`Os funcionários do CT foram à imprensa com comprovantes contra ${d.n}. A primeira pergunta de todo repórter: por que o clube não fez nada?`,e:ef({con:-9,tor:-3,ves:-3})}},
  dogFica(){return {t:'O mascote de quatro patas',txt:'O cachorro que invadiu o campo ganhou carteirinha de sócio e perfil nas redes. As camisas para cães venderam tudo.',e:sitE(sitEntra(custoP(.012)),ef({tor:2}))}},
  selVolta(d){const G=S.g,js=(d.ids||[]).map(jg).filter(Boolean);if(!js.length)return null;const j=js[0];
    if(chance(.16)){j.les=true;return {t:'Voltou machucado',txt:`${j.n} sentiu a coxa jogando pela seleção e volta direto para o departamento médico.`,e:ef({ves:-1})}}
    if(chance(.5)&&j.ovr<90){j.ovr++;return {t:'Voltou maior',txt:`${j.n} foi bem pela seleção e voltou com outra confiança.`,e:'força +1 · '+ef({ves:2})}}
    msg('Secretaria de futebol',`${js.map(x=>x.n).join(' e ')} já ${js.length>1?'voltaram':'voltou'} da seleção.`);return null}
});

const sitRef=()=>S.g.ele.filter(j=>!j.les&&!foraJ(j)&&j.pos!=='GOL').sort((a,b)=>b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)));
const sitGol=()=>S.g.ele.filter(j=>j.pos==='GOL').sort((a,b)=>b.ovr-a.ovr)[0];
EVT.push(
  {id:'st_cao',t:'Um cachorro parou o jogo',txt:'Um vira-lata caramelo invadiu o gramado, driblou dois seguranças e dormiu no círculo central. O vídeo já passou de 20 milhões de visualizações.',o:[
    {t:'Adotar o cachorro e dar a ele uma camisa',run:()=>{fut(3,'dogFica',{});return {txt:'O cachorro agora mora no CT. O roupeiro diz que não gosta dele e já comprou uma casinha.',e:ef({tor:2,ves:1})}}},
    {t:'Encaminhar para um abrigo parceiro',ef:{tor:1},r:'Em dois dias ele tinha uma família.'},
    {t:'Cobrar a segurança pela falha',ef:{con:1},r:'O portão 4 ganhou um cadeado novo. A internet achou você sem graça.'}]},
  {id:'st_luz',t:'Apagou a luz',cond:G=>{const p=prox();return !!p&&p.casa},txt:'Um teste na véspera do jogo derrubou metade dos refletores. O eletricista pode trocar tudo hoje ou fazer um arranjo.',o:G=>{const v=custoP(.02);return [
    {t:`Trocar o quadro de energia (${mi(v)})`,run:()=>({txt:'Refletores novos, luz forte e nenhuma surpresa.',e:sitE(sitPaga(v),ef({con:1}))})},
    {t:'Fazer o arranjo e torcer',run:()=>chance(.45)?{txt:'A luz caiu aos 20 minutos do segundo tempo. O jogo ficou parado por 50 minutos, e veio multa.',e:sitE(sitPaga(custoP(.03)),ef({tor:-3,con:-3}))}:{txt:'Aguentou. O eletricista pediu para nunca mais fazer isso.'}}]}},
  {id:'st_fem',t:'O time feminino pede o estádio',txt:'O time feminino chegou à semifinal e quer jogar no estádio principal, não no campo do CT.',o:G=>{const v=custoP(.008);return [
    {t:`Abrir o estádio, com entrada barata (${mi(v)})`,run:()=>{const n=Math.round(S.g.soc*.012+120);S.g.soc+=n;return {txt:`Recorde de público da categoria e ${n.toLocaleString('pt-BR')} novos sócios.`,e:sitE(sitPaga(v),ef({tor:3,con:1}))}}},
    {t:'Fazer jogo duplo com o masculino',ef:{tor:2},r:'Quem chegou cedo viu os dois. O gramado reclamou um pouco.'},
    {t:'Manter no CT',ef:{tor:-3},r:'As jogadoras publicaram uma foto do campo do CT. A legenda dizia só: "semifinal".'}]}},
  {id:'st_roup',t:'Quarenta anos de roupeiro',txt:'O roupeiro completa 40 anos de clube. Ele já escondeu chuteira de técnico, costurou camisa em final e sabe o segredo de todo mundo.',o:G=>{const v=custoP(.003);return [
    {t:`Jogo de homenagem e um presente do clube (${mi(v)})`,run:()=>({txt:'Ele entrou em campo com o time e chorou no hino. O vestiário também.',e:sitE(sitPaga(v),ef({ves:5,tor:2}))})},
    {t:'Dar o nome dele à rouparia',ef:{ves:3},r:'Ele passou a tarde inteira polindo a placa.'},
    {t:'Mandar um e-mail de parabéns',ef:{ves:-2},r:'Ele não usa e-mail.'}]}},
  {id:'st_voo',cond:G=>{const p=prox();return !!p&&!p.casa},t:'O voo foi cancelado',txt:'A companhia cancelou o voo da delegação para o próximo jogo fora. Sobraram duas saídas.',o:G=>{const v=custoP(.018);return [
    {t:`Fretar um avião (${mi(v)})`,run:()=>({txt:'O grupo chegou descansado e agradeceu.',e:sitE(sitPaga(v),ef({ves:3}))})},
    {t:'Ir de ônibus durante a noite',ef:{ves:-4},r:'Foram onze horas de estrada. O zagueiro mais alto dormiu no corredor.'}]}},
  {id:'st_mascara',t:'O goleiro virou figurinha',cond:()=>!!sitGol(),txt:()=>`Uma careta de ${sitGol().n} no último jogo virou a figurinha mais usada do país. Ele está adorando; o técnico, não.`,o:[
    {t:'Vender camisa com a careta',run:()=>({txt:'Esgotou no primeiro dia.',e:sitE(sitEntra(custoP(.01)),ef({tor:2,ves:1}))})},
    {t:'Pedir foco no próximo jogo',ef:{ves:-1,con:1},r:'Ele fez a careta na hora de concordar.'}]},
  {id:'st_neto',t:'A carta do menino',txt:'Um menino de 8 anos escreveu ao clube. Quer entrar em campo de mãos dadas com o capitão no aniversário do avô, que o levou ao primeiro jogo.',o:[
    {t:'Convidar os dois e entregar a camisa no gramado',ef:{tor:3,ves:2},r:'O avô não largou a camisa nem para a foto.'},
    {t:'Responder com uma carta assinada pelo elenco',ef:{tor:1},r:'A carta foi emoldurada na sala da família.'}]},
  {id:'st_num10',cond:()=>!!sitRef()[0],t:'A camisa 10',txt:()=>`A família do maior ídolo do clube pede para aposentar a camisa 10. Quem usa hoje é ${sitRef()[0].n}, que não gostou da ideia.`,o:[
    {t:'Aposentar por uma temporada, em homenagem',ef:{tor:4,ves:-3},r:'O número 10 ficou pendurado no túnel de entrada.'},
    {t:'Manter: "camisa 10 é para ser vestida"',ef:{ves:3,tor:-1},r:'O dono da 10 prometeu honrar o número. Agora vai ser cobrado.'},
    {t:'Pôr as iniciais do ídolo na gola',ef:{tor:2,ves:1},r:'Bonito, discreto e todo mundo saiu satisfeito.'}]},
  {id:'st_escala',t:'Vazou a escalação',txt:'Pela terceira vez, um perfil anônimo publicou a escalação antes do técnico contar ao grupo. O traidor está dentro do CT.',o:[
    {t:'Passar escalações diferentes a cada suspeito',ef:{ves:2,con:1},r:'A versão com o goleiro no ataque saiu às 14h. Era o fisiologista.'},
    {t:'Recolher os celulares de todos',ef:{ves:-5},r:'O elenco se sentiu na escola. O vazamento continuou.'},
    {t:'Deixar para lá',ef:{ves:-2},r:'O adversário agradeceu pela gentileza.'}]},
  {id:'st_greve',cond:G=>{const p=prox();return !!p&&p.casa},t:'Greve de ônibus no dia do jogo',txt:'A cidade amanheceu sem ônibus, e o jogo é em casa. Metade da torcida não tem como chegar.',o:G=>{const v=custoP(.007);return [
    {t:`Pagar vans saindo dos bairros (${mi(v)})`,run:()=>({txt:'As vans chegaram cantando.',e:sitE(sitPaga(v),ef({tor:4}))})},
    {t:'Abrir os portões mais cedo e pedir caronas solidárias',ef:{tor:2},r:'A torcida se organizou sozinha. Um senhor levou nove numa Kombi.'},
    {t:'Não fazer nada',ef:{tor:-2},r:'Muita gente ouviu o jogo pelo rádio, com o ingresso na mão.'}]}},
  {id:'st_craque',cond:()=>!!sitRef()[1],t:'O anúncio de cerveja',txt:()=>`${sitRef()[1].n} gravou uma propaganda de cerveja sem avisar. A marca é concorrente do patrocinador do estádio.`,o:[
    {t:'Negociar: a marca retira o anúncio e o clube arruma outro para ele',ef:{ves:1,cre:2},r:'Ele trocou a cerveja por uma marca de colchão. Diz que combina mais.'},
    {t:'Aplicar a multa do contrato',run:()=>({txt:'Multa aplicada. Ele pagou calado.',e:sitE(sitEntra(custoP(.004)),ef({ves:-3,con:1}))})},
    {t:'Fingir que não viu',ef:{cre:-4},r:'O patrocinador viu.'}]},
  {id:'st_museu',cond:()=>dividaT()>recM()*6,t:'Vender a taça?',txt:'Um colecionador oferece uma pequena fortuna pela taça mais antiga da sala de troféus. "Com a dívida que vocês têm, faria bem ao clube."',o:G=>{const v=custoP(.25);return [
    {t:'Recusar e emprestar a taça para uma exposição paga',run:()=>({txt:'A exposição rodou três cidades. A taça voltou para casa.',e:sitE(sitEntra(custoP(.03)),ef({tor:3,con:2}))})},
    {t:`Vender (${mi(v)})`,run:()=>({txt:'O dinheiro entrou. A prateleira vazia virou capa de jornal.',e:sitE(sitEntra(v),ef({tor:-14,con:-10}))})}]}},
  {id:'sel_conv',ag:1,cond:G=>!!(G.selC&&G.selC.ns),t:G=>G.selC.ns.length>1?'Convocados!':'Convocado!',txt:G=>`${G.selC.ns.join(' e ')} ${G.selC.ns.length>1?'foram chamados':'foi chamado'} para a seleção e ${G.selC.ns.length>1?'desfalcam':'desfalca'} o time na próxima rodada. O técnico pede que você tente segurar.`,o:G=>{const v=custoP(.012)*G.selC.ns.length;return [
    {t:`Liberar com festa (+${mi(v)} pela cessão)`,run:()=>{G.selC.ids.map(jg).filter(Boolean).forEach(j=>{j.fora={ate:G.abs,m:'na seleção'};j.sel=(j.sel||0)+1});fut(2,'selVolta',{ids:G.selC.ids});conq('selecao');return {txt:'O clube publicou a foto com a camisa da seleção. O orgulho é grande; o desfalque também.',e:sitE(sitEntra(v),ef({tor:2,ves:1}))}}},
    {t:'Pedir a dispensa: o clube precisa dele',run:()=>({txt:`${G.selC.ns[0]} fica para o jogo, mas não fala com ninguém no treino. O sonho de menino ficou para depois.`,e:ef({ves:-5,con:1})})}]}}
);

ENTREV.push(
  {id:'st_vira',cond:G=>G.res[0]==='v'&&G.res[1]==='d',t:()=>'O time perdeu uma, ganhou a outra. Qual é o time de verdade?',o:()=>[
    {t:'O que trabalha igual nas duas semanas. A tabela mostra o resto.',ef:{ves:2,con:1},r:'O técnico agradeceu: a frase foi para o mural do CT.'},
    {t:'O que ganhou, claro.',ef:{tor:1},r:'A torcida riu. Os analistas, não.'},
    {t:'Pergunte ao técnico, ele é pago para isso.',ef:{ves:-3},r:'O técnico soube da resposta pelo rádio.'}]},
  {id:'st_vendeu',cond:G=>G.st.vendas>0,t:()=>'O clube vendeu jogador nesta temporada. Onde está esse dinheiro?',o:()=>[
    {t:'Está no balanço: folha, dívida e base. Mostro linha por linha.',ef:{con:3,tor:1},r:'O repórter pediu a planilha. Você mandou no mesmo dia.'},
    {t:'No caixa, onde deveria estar.',r:'Resposta curta. A dúvida continuou.'},
    {t:'Futebol é caro, meu amigo.',ef:{tor:-2,con:-2},r:'Virou figurinha com a sua cara.'}]},
  {id:'st_lesao',cond:G=>G.ele.filter(j=>j.les).length>=3,t:G=>`São ${G.ele.filter(j=>j.les).length} jogadores machucados. O departamento médico falhou?`,o:()=>[
    {t:'Vamos rever carga de treino, viagens e calendário antes de apontar culpado.',ef:{ves:3},r:'Os médicos respiraram, e o preparador trouxe um plano novo.'},
    {t:'É azar. Acontece.',ef:{tor:-1},r:'A lista de machucados saiu ao lado da frase.'},
    {t:'Sim, e vai rolar cabeça.',ef:{ves:-4,tor:1},r:'O médico mais antigo pediu para sair.'}]},
  {id:'st_empate',cond:G=>G.res.slice(0,4).filter(x=>x==='e').length>=2,t:()=>'O time empata demais. Falta coragem?',o:()=>[
    {t:'Falta transformar chance em gol. A coragem eu vejo no treino.',ef:{ves:3},r:'Os atacantes entenderam o recado, com carinho.'},
    {t:'Empate fora de casa é bom resultado.',ef:{tor:-2},r:'Um dos empates foi em casa. A arquibancada lembrou.'},
    {t:'Falta ataque, e isso se resolve no mercado.',ef:{ves:-3,tor:2},r:'O centroavante saiu do treino sem falar com ninguém.'}]},
  {id:'st_jovem',cond:G=>(G.bas||[]).some(j=>j.pr),t:()=>'Tem garoto pronto na base e jogador caro no banco. Por quê?',o:()=>[
    {t:'Garoto sobe na hora certa, não na pressa. Mas vai subir.',ef:{ves:2,tor:1},r:'O coordenador da base mandou a entrevista para os pais.'},
    {t:'Contrato caro tem de jogar.',ef:{tor:-3},r:'A torcida discordou em coro.'},
    {t:'Quem escala é o técnico.',r:'Resposta segura e esquecida em cinco minutos.'}]},
  {id:'st_divreal',cond:()=>dividaT()>recM()*10,t:()=>`Com ${mi(dividaT())} de dívida, o clube ainda é viável?`,o:()=>[
    {t:'É, com folha sob controle, dívida barata e tempo. O plano está publicado.',ef:{con:3,cre:3},r:'Dois credores ligaram no dia seguinte, desta vez para conversar.'},
    {t:'Clube grande não quebra.',ef:{cre:-4,tor:1},r:'O mercado já ouviu essa frase antes.'},
    {t:'Essa dívida não é minha.',ef:{con:-3},r:'Os conselheiros lembraram que agora é.'}]}
);

AGP.push(
  {k:'st_hosp',t:'Visita ao hospital infantil',d:'Você, três jogadores e o mascote.',h:2,cond:()=>true,uma:1,
    run:()=>({txt:'O centroavante perdeu três partidas de videogame para uma menina de 9 anos. Pediu revanche.',e:ef({tor:2,ves:3})})},
  {k:'st_ex',t:'Almoço com ex-presidentes',d:'Eles conhecem todos os esqueletos do armário.',h:2,uma:1,cond:()=>true,
    run:G=>{if(chance(.5)){if(G.opo)G.opo.f=Math.max(0,G.opo.f-5);return {txt:'Um deles contou quem financia a oposição. A sobremesa foi ótima.',e:ef({con:1})+' · oposição −5'}}return {txt:'Duas horas de histórias de 1987 e nenhuma informação útil.',e:ef({con:2})}}},
  {k:'st_cred',t:'Reunião com todos os credores',d:'Mostrar o plano de pagamento a todos de uma vez.',h:4,uma:1,cond:()=>dividaT()>recM()*5,
    run:G=>{const ds=G.divs.filter(d=>d.saldo>0&&d.j>0);if(ds.length&&chance(.25+G.ind.cre/130)){ds.forEach(d=>d.j=Math.round(d.j*.94*1e5)/1e5);return {txt:'Os credores gostaram dos números. Todos os juros caíram 6%.',e:ef({cre:4,con:1})}}return {txt:'Eles ouviram e pediram três meses de contas em dia antes de mexer nos juros.',e:ef({cre:2})}}},
  {k:'st_podcast',t:'Podcast de torcedores',d:'Duas horas de conversa solta, sem assessor.',h:2,cond:()=>true,
    run:G=>{const n=Math.round(G.soc*.006+30);if(chance(.75)){G.soc+=n;return {txt:`Você contou como virou torcedor e a internet gostou. ${n} novos sócios.`,e:ef({tor:3})}}return {txt:'Você errou a escalação do time campeão. O corte viralizou.',e:ef({tor:-2})}}},
  {k:'st_arb',t:'Curso de regras com um ex-árbitro',d:'O elenco reclama menos quando entende a regra.',h:1,uma:1,custo:()=>custoP(.002),cond:()=>true,
    run:()=>({txt:'O zagueiro descobriu que cometia o mesmo pênalti há dez anos.',e:ef({ves:3})})},
  {k:'st_cozinha',t:'Almoçar no refeitório do CT',d:'Sem aviso, na mesa dos funcionários.',h:1,cond:()=>true,
    run:()=>chance(.3)?{txt:'A cozinheira contou que o fornecedor de carne cobra por um corte e entrega outro. Contrato revisto.',e:sitE(sitEntra(custoP(.006)),ef({ves:1}))}:{txt:'O feijão estava ótimo, e o roupeiro contou uma história impublicável.',e:ef({ves:2})}}
);
CONQ.push({id:'selecao',n:'Celeiro da seleção',d:'Cedeu um jogador para a seleção.'},{id:'virada',n:'Papo de vestiário',d:'Virou um jogo grande depois de ir perdendo para o intervalo.'});

/* ---------- convocação: quatro datas por temporada; só para jogador de nível de seleção ---------- */
const SELW=[9,17,26,33];
{const _e=endWeek;endWeek=function(){_e.apply(this,arguments);const G=S.g;if(!G||S.phase!=='car'||G.sem>SEMT())return;
  G.ele.forEach(j=>{if(j.fora&&j.fora.ate<G.abs)delete j.fora});
  if(!SELW.includes(G.sem))return;const L=G.ele.filter(j=>j.ovr>=80&&!j.les&&!foraJ(j)).sort((a,b)=>b.ovr-a.ovr).slice(0,4).filter(j=>chance(clamp((j.ovr-76)*.09,.2,.85))).slice(0,2);
  if(L.length){G.selC={ids:L.map(j=>j.id),ns:L.map(j=>j.n)};G.pop.push({k:'ev',id:'sel_conv'})}}}
