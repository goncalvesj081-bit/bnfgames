'use strict';
/* DIRETORIA · dados: clubes (todos fictícios) e escalas de receita por divisão */
const CLUBES=[
  /* Série A */
  ['Imperial FC','Niterói','#1B3A8C','#F4D35E','A',75],['Bandeirante SC','Campinas','#111111','#E9E9E9','A',74],['Atlético Serrano','Petrópolis','#B3202A','#FFFFFF','A',73],
  ['União Metropolitana','Belo Horizonte','#0D5C3A','#FFFFFF','A',72],['Real Planalto','Brasília','#5B2A86','#F2C14E','A',71],['Estrela do Mar EC','Recife','#0F4C81','#E63946','A',71],
  ['Tupã EC','Curitiba','#2E7D32','#F1F1F1','A',70],['Cidade Alta FC','Salvador','#C1121F','#003049','A',69],['Sereno AC','Porto Alegre','#1D3557','#A8DADC','A',68],['Aurora EC','Fortaleza','#F77F00','#1B1B1B','A',68],
  /* Série B */
  ['Mangueiral FC','Juiz de Fora','#006D4F','#F8F8F8','B',66],['Pioneiros FC','Londrina','#8D0801','#F2E8CF','B',65],['Ipê Amarelo EC','Goiânia','#E9C46A','#264653','B',64],
  ['Atlético Ribeirinho','Manaus','#023E8A','#FFD60A','B',64],['Nova Esperança FC','Natal','#2B9348','#111111','B',63],['Canarinho da Serra','Caxias','#FFC300','#003566','B',63],
  ['Barra Funda AC','São Paulo','#9D0208','#111111','B',62],['Dragões do Cerrado','Cuiabá','#6A040F','#FFBA08','B',61],['Brisa do Agreste FC','Caruaru','#48CAE4','#03045E','B',61],['Sertanejo EC','Teresina','#7F5539','#EDE0D4','B',60],
  /* Série C */
  ['Jequitibá FC','Ribeirão Preto','#386641','#F2E8CF','C',58],['Rubro-Verde do Interior','Uberaba','#BC4749','#386641','C',57],['Recreativo Boa Vista','Boa Vista','#3A0CA3','#F72585','C',57],
  ['Ferrinho EC','Volta Redonda','#495057','#F8F9FA','C',56],['Mocidade da Vila','Santos','#0077B6','#FFFFFF','C',56],['Pedra Branca FC','Florianópolis','#F8F9FA','#212529','C',55],
  ['Atlético Lagoano','Maceió','#0096C7','#FB8500','C',55],['Cometa EC','Campina Grande','#240046','#E0AAFF','C',54],['Santa Luzia FC','Aracaju','#D00000','#FFBA08','C',53],['Operários do Porto','Vitória','#14213D','#FCA311','C',53]
].map((c,i)=>({id:i,n:c[0],cid:c[1],c1:c[2],c2:c[3],div:c[4],f:c[5]}));
/* clubes tradicionais em crise que o jogador pode presidir (Série B) */
const OPCOES=[10,12,16];
const HIST_CLUBE={
  10:'Fundado por ferroviários em 1912. Dois títulos nacionais nos anos 80, um estádio de 30 mil lugares e uma dívida que ninguém quer olhar.',
  12:'O time do cerrado que encheu estádio nos anos 2000. Caiu, voltou, caiu de novo. A torcida é fiel; o caixa, nem tanto.',
  16:'Clube de bairro que virou gigante na capital. Revela craques como ninguém e vende mal como ninguém.'};
/* receitas mensais de referência por divisão (valores do jogo, fictícios) */
const DIVS={A:{n:'Série A',tv:6e6,pat:1.8e6,soc:1.3,pub:1.4},B:{n:'Série B',tv:2e6,pat:5e5,soc:1,pub:1},C:{n:'Série C',tv:4e5,pat:1.2e5,soc:.75,pub:.65}};
const DORD=['A','B','C'];
const ESTRANG=['Lisboa Atlético','FC Rotterdam Zuid','Racing Andaluz','Sporting Minho','AC Lombardia','Olympique Provence','Dínamo do Leste','Al-Saqr FC'];
const EMPRESAS=['BetPrime','GolBet','SorteMax','ApostaJá','Bet10','LanceCerto'];
