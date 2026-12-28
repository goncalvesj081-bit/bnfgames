# Mandato: regras do jogo ainda não confirmadas

O Planalto não respondeu a este ambiente (28/12/2026). Nada aqui foi conferido na fonte oficial, e o jogo não cita lei
nenhuma. São simplificações, mostradas no jogo como "a conferir" ou "formato simplificado".

| Regra no jogo | Onde está | Situação |
| --- | --- | --- |
| ⚠ Folha acima de 54% da receita gera alerta | `LIM_FOLHA`, `motor.js` | a conferir |
| ⚠ Folha do estado acima de 49% da receita gera alerta | `limF`, `motor.js` | a conferir |
| ⚠ Prefeito e governador: no máximo dois mandatos seguidos | `podeCand`, `motor.js` | a conferir |
| ⚠ Cassação com dois terços da Câmara | `cassaVota`, `motor.js` | a conferir |
| ⚠ Cassado fica uma eleição de fora | `podeCand`, `motor.js` | a conferir |
| ⚠ Câmara com 9 a 23 cadeiras, conforme a população | `nCam`, `motor.js` | tamanho do jogo |
| Eleição em turno único para qualquer cidade | `eleicao`, `campanha.js` | simplificação |
| Vereador entra pela ordem de votos, sem quociente partidário | `eleicao`, `campanha.js` | simplificação |
| Receita por habitante, custos, salários e juros | `novaCidade`, `contaMes` | valores do jogo |
| Aposentadoria obrigatória depois dos 75 anos | `podeCand` | regra do jogo |
| ⚠ Eleições estaduais dois anos depois das municipais (mandatos em 2031, 2035...) | `escAno`, `estado.js` | a conferir |
| ⚠ Prefeito e governador deixam o cargo para disputar outro; vereador e deputado mantêm a cadeira se perderem | `meioVai`, `meioFim`, `estado.js` | a conferir |
| ⚠ Governador só a partir dos 30 anos | `podeCand`, `motor.js` | a conferir |
| Governador precisa ter sido prefeito ou deputado antes | `podeCand`, `motor.js` | regra do jogo |
| Assembleia com 15 a 27 cadeiras, conforme a população | `nCam`, `motor.js` | tamanho do jogo |
| Três emendas por ano para cada deputado (quatro na comissão de Orçamento) | `emCota`, `estado.js` | regra do jogo |
| Estado dividido em oito regiões em volta de cidades reais; prefeitos fictícios | `novoEstado`, `estado.js` | simplificação |
| No Distrito Federal, as regiões e a disputa local seguem o mesmo molde dos municípios | `novoEstado`, `estado.js` | simplificação |
| Receita estadual por habitante, custo de obras, convênios e dívida | `novoEstado`, `OBRAS` | valores do jogo |

A população dos estados (`UFPOP`, em `dados/estado.js`) é a do Censo 2022, conferida na API do IBGE
(`servicodados.ibge.gov.br`, agregado 4714, variável 93) em 28/12/2026.

Divisão da folha entre as áreas (`FOLP`), economia dos cortes (`CORTES`) e adiantamento da dívida sem multa são valores e regras do jogo.

⚠ Impostos: o jogo deixa mudar IPTU, ISS, IPVA e ICMS uma vez por ano, com efeito no mês seguinte e sem votação. Quem
pode mudar o quê, por qual caminho e a partir de quando está a conferir. Percentuais e reações são valores do jogo.
