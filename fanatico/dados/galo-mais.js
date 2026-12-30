'use strict';
/* FANÁTICO · Atlético-MG: mais perguntas, escalações, ídolos e tabuleiros (1.6.0).
   Conferido na Wikipédia em português em 30/12/2026: finais da Libertadores de 2013 e 2024, da Copa do Brasil de 2014, 2016, 2021 e 2024,
   da Conmebol de 1997 e do Mineiro de 2026, Recopa de 2014, Supercopa de 2022, Mundial de 2013, Brasileiros de 1971, 1977, 1980 e 1999, o 9 a 2 de 1927,
   Clássico Mineiro, o clube e os verbetes dos jogadores. Tudo entra no fim das listas: a posição de cada item fica guardada no save. */
{const X=COMPLETO['Atlético-MG'],R=X.raiz;
X.perg.push(
['Quem o Galo eliminou nas oitavas da Libertadores de 2013?','São Paulo',['Tijuana','Newell\'s Old Boys','Corinthians'],'2 a 1 no Morumbi e 4 a 1 no Independência.'],
['Quem fez três gols no 4 a 1 sobre o São Paulo, na Libertadores de 2013?','Jô',['Ronaldinho','Bernard','Diego Tardelli'],'Tardelli fez o outro.'],
['Quem foi o artilheiro da Libertadores de 2013?','Jô',['Diego Tardelli','Ronaldinho','Bernard'],'Sete gols, o último deles na final.'],
['Quem abriu o placar na volta da final de 2013, no Mineirão?','Jô',['Leonardo Silva','Bernard','Réver'],'Logo no começo do segundo tempo.'],
['Quem bateu o pênalti que Victor pegou contra o Tijuana?','Riascos',['Martínez','Arce','Ferreyra'],'Foi aos 47 do segundo tempo, em 30 de maio de 2013.'],
['Quem o Galo eliminou na semifinal da Libertadores de 2013?','Newell\'s Old Boys',['Tijuana','Boca Juniors','São Paulo'],'Nos pênaltis, no Independência. Victor pegou a última cobrança.'],
['Em que cidade foi o primeiro jogo da final de 2013?','Assunção',['Buenos Aires','Montevidéu','Rosário'],'No Defensores del Chaco: Olimpia 2 a 0.'],
['Em que lugar o Galo terminou o Mundial de Clubes de 2013?','Terceiro',['Segundo','Quarto','Quinto'],'Venceu o Guangzhou por 3 a 2 na disputa do terceiro lugar.'],
['Quem eliminou o Galo no Mundial de 2013?','Raja Casablanca',['Monterrey','Bayern de Munique','Guangzhou Evergrande'],'3 a 1 para o time da casa, em Marrakech.'],
['Contra que time Ronaldinho estreou pelo Galo?','Palmeiras',['Bahia','Náutico','Figueirense'],'1 a 0 no Pacaembu, em 10 de junho de 2012.'],
['Quantos gols Ronaldinho fez pelo Galo?','28',['18','41','55'],'Foram 28 gols em 88 jogos.'],
['Contra quem foi o último jogo de Ronaldinho pelo Galo?','Lanús',['Olimpia','Cruzeiro','Palmeiras'],'Saiu com a taça da Recopa de 2014.'],
['Por que Ronaldinho escolheu o número 49?','É o ano em que a mãe dele nasceu',['Era o número dele no Barcelona','Foi escolha da torcida','Era o número do irmão, Assis'],'A 10 já estava inscrita com Guilherme.'],
['Para que clube Bernard foi vendido em 2013?','Shakhtar Donetsk',['Porto','Zenit','CSKA Moscou'],'Foi logo depois do título da Libertadores.'],
['Quem disse que Bernard tinha alegria nas pernas?','Felipão',['Cuca','Ronaldinho','Dorival Júnior'],'Era o técnico da Seleção.'],
['Quem foi o artilheiro do Brasileirão de 2021?','Hulk',['Keno','Eduardo Vargas','Nacho Fernández'],'No mesmo ano, foi também artilheiro da Copa do Brasil.'],
['Quantos gols Hulk fez pelo Galo em 2021?','36',['19','24','51'],'36 gols em 68 jogos.'],
['Quem fez os gols do Galo no 2 a 2 da Supercopa de 2022?','Nacho Fernández e Hulk',['Keno e Hulk','Vargas e Nacho Fernández','Keno e Zaracho'],'Depois vieram 24 cobranças de pênalti.'],
['Em que cidade o Galo ganhou a Supercopa de 2022?','Cuiabá',['Brasília','Belo Horizonte','Manaus'],'Na Arena Pantanal.'],
['Quanto ficou a disputa de pênaltis da Supercopa de 2022?','8 a 7',['4 a 3','5 a 4','6 a 5'],'Hulk converteu duas cobranças.'],
['Quem fez os gols do primeiro jogo da final da Copa do Brasil de 2014?','Luan e Dátolo',['Diego Tardelli e Luan','Dátolo e Carlos','Marcos Rocha e Jô'],'2 a 0 sobre o Cruzeiro.'],
['Em que estádio foi o primeiro jogo da final de 2014?','Independência',['Mineirão','Arena do Jacaré','Parque do Sabiá'],'O segundo foi no Mineirão.'],
['Quanto foi o primeiro jogo da final da Copa do Brasil de 2021?','4 a 0',['2 a 0','2 a 1','3 a 1'],'Hulk, Keno e dois de Eduardo Vargas.'],
['Quem venceu o Galo na final da Copa do Brasil de 2016?','Grêmio',['Palmeiras','Cruzeiro','Internacional'],'3 a 1 no Mineirão e 1 a 1 em Porto Alegre.'],
['Quem venceu o Galo na final da Copa do Brasil de 2024?','Flamengo',['Vasco','São Paulo','Corinthians'],'3 a 1 no Maracanã e 1 a 0 na Arena MRV.'],
['Quem ficou com o título brasileiro de 1977?','São Paulo',['Flamengo','Internacional','Londrina'],'Nos pênaltis, com o Galo invicto.'],
['Contra quem o Galo decidiu o Brasileirão de 1980?','Flamengo',['São Paulo','Internacional','Grêmio'],'1 a 0 no Mineirão e 3 a 2 para eles no Maracanã.'],
['Contra quem o Galo decidiu o Brasileirão de 1999?','Corinthians',['Palmeiras','Vasco','São Paulo'],'Foram três jogos.'],
['Quem o Galo goleou por 9 a 2 em 1927?','Palestra Itália, o atual Cruzeiro',['América','Villa Nova','Sete de Setembro'],'É a maior goleada da história do clássico.'],
['Quem mais fez gols pelo Galo no clássico contra o Cruzeiro?','Guará',['Reinaldo','Ubaldo','Hulk'],'Foram 26. Reinaldo e Ubaldo têm 16.'],
['Que profissão Mário de Castro seguiu fora do campo?','Médico',['Advogado','Engenheiro','Dentista'],'Trabalhou por 22 anos em Formiga.'],
['Qual é o nome de Dadá Maravilha?','Dario José dos Santos',['José Reinaldo de Lima','Olavo Leite de Bastos','Éder Aleixo de Assis'],'Os outros são Reinaldo, Kafunga e Éder.'],
['Em que cidade mineira nasceu Reinaldo?','Ponte Nova',['Vespasiano','Formiga','Divinópolis'],'Em 11 de janeiro de 1957.'],
['Em que cidade nasceu Éder Aleixo?','Vespasiano',['Ponte Nova','Formiga','Sete Lagoas'],'A mesma da Cidade do Galo.'],
['Quantos gols Reinaldo fez pelo time profissional do Galo?','255',['211','195','309'],'309 é a soma com os gols da base.'],
['Para que clube italiano Toninho Cerezo foi em 1983?','Roma',['Sampdoria','Milan','Napoli'],'A Sampdoria veio em 1986.'],
['Quem era o técnico no título da Série B de 2006?','Levir Culpi',['Cuca','Tite','Dorival Júnior'],'No ano seguinte, ele ganhou também o Mineiro.'],
['De que país é Lucas Pratto?','Argentina',['Uruguai','Paraguai','Chile'],'Em 2015, virou o maior artilheiro estrangeiro do clube até então.'],
['De que país é o zagueiro Junior Alonso?','Paraguai',['Uruguai','Argentina','Colômbia'],'Foi o capitão na final da Copa do Brasil de 2021.'],
['De que país é Eduardo Vargas?','Chile',['Peru','Venezuela','Argentina'],'Fez gol na final da Copa do Brasil de 2021 e na da Libertadores de 2024.'],
['Em que estádio foi a final da Libertadores de 2024?','Monumental de Núñez',['Centenário','Maracanã','Defensores del Chaco'],'Em Buenos Aires.'],
['Quem fez o gol do Galo na final da Libertadores de 2024?','Eduardo Vargas',['Hulk','Paulinho','Deyverson'],'Ele entrou no intervalo e marcou no começo do segundo tempo.'],
['Quem era o técnico do Galo na final de 2024?','Gabriel Milito',['Cuca','Felipão','Jorge Sampaoli'],'O argentino também levou o time à final da Copa do Brasil daquele ano.'],
['Que jogador do Botafogo foi expulso no primeiro minuto da final de 2024?','Gregore',['Marlon Freitas','Barboza','Luiz Henrique'],'A falta foi aos 29 segundos de jogo.'],
['Em que data se comemora o Dia do Atleticano em Belo Horizonte?','25 de março',['24 de julho','19 de dezembro','2 de dezembro'],'É lei municipal de 2007, no dia do aniversário do clube.'],
['Quem o Galo tirou nos pênaltis nas oitavas da Libertadores de 2021?','Boca Juniors',['River Plate','Cerro Porteño','Palmeiras'],'0 a 0 nos dois jogos e 3 a 1 nas cobranças.'],
['Quem fez o último pênalti contra o Boca Juniors em 2021?','Everson',['Hulk','Nacho Fernández','Junior Alonso'],'O goleiro ainda defendeu duas cobranças.'],
['Quem tirou o Galo da Libertadores de 2021?','Palmeiras',['Flamengo','River Plate','Boca Juniors'],'0 a 0 e 1 a 1: valeu o gol fora de casa.'],
['Que marca passou a fazer a camisa do Galo em 2026?','Nike',['Adidas','Puma','Umbro'],'O contrato começou naquela temporada.'],
['O que a estrela amarela do escudo representa?','O Brasileirão de 1971',['A Libertadores de 2013','A Conmebol de 1992','A Copa dos Campeões de 1937'],'As vermelhas, que lembravam outras taças, saíram em 1999.']
);
R.perg.push(
['Em quantos jogos Reinaldo fez os 28 gols de 1977?','18',['22','25','29'],'Média de 1,55 gol por jogo.'],
['Quem quebrou, em 1997, o recorde de 28 gols de Reinaldo?','Edmundo',['Romário','Guilherme','Dimba'],'29 gols pelo Vasco. Guilherme igualou os 28 em 1999.'],
['Contra quem Reinaldo estreou pelo Galo, em 1973?','Valério',['Ceará','Uberaba','Villa Nova'],'Derrota por 2 a 1. Ele tinha 16 anos.'],
['Contra quem foi o último jogo de Reinaldo pelo Galo?','Ajax',['PSV','Feyenoord','Palmeiras'],'4 a 1 para os holandeses, em agosto de 1985.'],
['Quantos cartões vermelhos Reinaldo levou pelo Galo?','17',['4','9','28'],'Em 475 jogos.'],
['Em que clube Reinaldo encerrou a carreira?','Telstar',['Häcken','Palmeiras','Rio Negro'],'Da segunda divisão holandesa, em 1988.'],
['Que seleção levou dois gols de Dadá num amistoso de 1969?','União Soviética',['Iugoslávia','Romênia','Hungria'],'Depois desse jogo ele ganhou mais espaço no time.'],
['De que clube Dadá Maravilha veio para o Galo?','Campo Grande',['Bangu','Olaria','São Cristóvão'],'Um dirigente foi ver um jogador do São Cristóvão, e Dadá fez três gols.'],
['Quantos gols Dadá fez no Brasileirão de 1971?','15',['11','19','28'],'Foi o artilheiro da competição.'],
['Quem fez o gol do 1 a 0 sobre o São Paulo no triangular final de 1971?','Oldair',['Dadá Maravilha','Lola','Vanderlei'],'O lateral marcou aos 30 do segundo tempo, no Mineirão.'],
['Que time completou o triangular final de 1971, com Galo e São Paulo?','Botafogo',['Santos','Corinthians','Internacional'],'O jogo do título foi contra ele, no Maracanã.'],
['Quem era o goleiro titular na final de 1971?','Renato',['Mussula','Mazurkiewicz','Ortiz'],'Ele jogou as duas partidas do Galo no triangular.'],
['Quem apitou os três jogos do triangular final de 1971?','Armando Marques',['Arnaldo Cezar Coelho','José Roberto Wright','Romualdo Arppi Filho'],'Ele esteve nos dois jogos do Galo e no São Paulo x Botafogo.'],
['Aos quantos minutos do segundo tempo Dadá fez o gol do título de 1971?','16',['5','29','41'],'Botafogo 0 x 1 Galo, em 19 de dezembro.'],
['Contra quem Mário de Castro fez quatro gols no último jogo da carreira?','Villa Nova',['América','Palestra Itália','Sete de Setembro'],'O Galo perdia por 3 a 0 e virou, no título de 1931.'],
['Em que cidade nasceu Mário de Castro?','Formiga',['Ponte Nova','Vespasiano','Nova Lima'],'Foi lá também que ele trabalhou como médico.'],
['Quem passou Mário de Castro como maior artilheiro do clube, em 1974?','Dadá Maravilha',['Reinaldo','Guará','Ubaldo'],'Reinaldo passou os dois depois.'],
['Quem fez três gols cada um no 9 a 2 de 1927?','Said e Jairo',['Mário de Castro e Said','Getúlio e Jairo','Brant e Getulinho'],'Mário de Castro fez dois, e Getúlio, um.'],
['Quem ganhou os dez Mineiros seguidos que o Galo interrompeu em 1926?','América',['Villa Nova','Palestra Itália','Siderúrgica'],'O deca foi de 1916 a 1925.'],
['De quantos jogos é a maior série invicta do Galo no clássico?','13',['8','17','21'],'De 1985 a 1987: cinco vitórias e oito empates.'],
['Quantas pessoas viram o clássico de maior público, em 1969?','123 mil',['94 mil','102 mil','115 mil'],'123.351 presentes, em 4 de maio, no Mineirão.'],
['Quem era o técnico do Galo na final do Brasileirão de 1977?','Barbatana',['Telê Santana','Procópio Cardoso','Ricardo Díez'],'Ele jogou na excursão do Campeão do Gelo.'],
['Quem era o técnico do Galo na final de 1980?','Procópio Cardoso',['Barbatana','Telê Santana','Jair Pereira'],'Ele tem 328 jogos no comando do clube.'],
['Quem era o técnico do Galo nas finais de 1999?','Humberto Ramos',['Levir Culpi','Marcelo Oliveira','Carlos Alberto Parreira'],'Ele foi campeão como jogador em 1971.'],
['Quem o Galo eliminou na semifinal do Brasileirão de 1977?','Londrina',['Operário','Internacional','Coritiba'],'4 a 2 no Mineirão, com três de Reinaldo, e 2 a 2 no Paraná.'],
['Quantos atleticanos foram expulsos na volta da final de 1980?','3',['1','2','4'],'Reinaldo, Palhinha e Chicão.'],
['Quem fez os dois gols do Galo no Maracanã na final de 1980?','Reinaldo',['Éder Aleixo','Palhinha','Toninho Cerezo'],'Ele também fez o do 1 a 0 na ida.'],
['Quem fez os três gols do Galo no primeiro jogo da final de 1999?','Guilherme',['Marques','Robert','Belletti'],'3 a 2 sobre o Corinthians, no Mineirão.'],
['Com quantos segundos saiu o primeiro gol da final de 1999?','15',['29','44','58'],'Guilherme fez os três do Galo naquele jogo.'],
['Quem era o goleiro do Galo no primeiro jogo da final de 1999?','Kléber',['Velloso','Taffarel','Émerson'],'Velloso jogou os dois seguintes.'],
['Quantos gols o Galo fez na casa do Lanús na final de 1997?','4',['1','2','3'],'4 a 1, de virada.'],
['Quem fez o gol do Galo no segundo jogo da final da Conmebol de 1997?','Jorginho',['Marques','Valdir','Hernani'],'1 a 1 no Mineirão.'],
['Quem o Galo eliminou na semifinal da Conmebol de 1997?','Universitario',['América de Cali','Colón','Danubio'],'2 a 0 em Lima e 4 a 0 no Mineirão.'],
['Quem fez o gol do Galo no primeiro jogo da Recopa de 2014?','Diego Tardelli',['Jô','Ronaldinho','Maicosuel'],'1 a 0 na Argentina.'],
['Qual foi o placar do segundo jogo da Recopa de 2014?','4 a 3',['2 a 1','3 a 2','4 a 2'],'Na prorrogação, no Mineirão.'],
['Quem fez os dois gols da prorrogação da Recopa de 2014?','Jogadores do Lanús, contra',['Diego Tardelli','Jô e Luan','Guilherme e Dátolo'],'Gómez e Ayala marcaram contra o próprio gol.'],
['Quem bateu o último pênalti do Galo na final de 2013?','Leonardo Silva',['Jô','Guilherme','Alecsandro'],'O Galo converteu as quatro cobranças que fez.'],
['Quem bateu o primeiro pênalti do Galo na final de 2013?','Alecsandro',['Guilherme','Jô','Leonardo Silva'],'Ele tinha entrado no segundo tempo.'],
['Que jogador do Olimpia errou a cobrança que deu o título de 2013?','Giménez',['Miranda','Ferreyra','Aranda'],'Victor já tinha defendido a de Miranda.'],
['Quem foi expulso pelo Olimpia na volta da final de 2013?','Manzur',['Candia','Pittoni','Aranda'],'Foi no fim do tempo normal, pouco antes do gol de Leonardo Silva.'],
['Quem foi expulso pelo Galo no primeiro jogo da final de 2013?','Richarlyson',['Pierre','Marcos Rocha','Josué'],'Júnior César jogou a volta na lateral.'],
['Quem apitou o segundo jogo da final de 2013?','Wilmar Roldán',['Néstor Pitana','Antonio Arias','Facundo Tello'],'O colombiano. Pitana apitou a ida.'],
['Quem fez no último minuto o gol do terceiro lugar no Mundial de 2013?','Luan',['Jô','Ronaldinho','Diego Tardelli'],'3 a 2 no Guangzhou.'],
['Quem fez o gol do Galo na derrota para o Raja, no Mundial de 2013?','Ronaldinho',['Jô','Diego Tardelli','Luan'],'O Raja venceu por 3 a 1.'],
['Quem empatou em 2 a 2 no fim do jogo em Tijuana, em 2013?','Luan',['Réver','Jô','Alecsandro'],'Aos 47 do segundo tempo.'],
['Quem fez dois gols no 3 a 0 sobre o River Plate em 2021?','Zaracho',['Hulk','Nacho Fernández','Eduardo Vargas'],'Hulk fez o outro.'],
['Quem fez o gol do Galo em Buenos Aires contra o River em 2021?','Nacho Fernández',['Zaracho','Hulk','Eduardo Vargas'],'1 a 0 no Monumental de Núñez.'],
['Que apelido Cerezo ganhou por apaziguar o elenco?','Capitão da Paz',['Fio de Esperança','Canhão','Doutor'],'Ele conseguiu a volta do goleiro Ortiz aos treinos.'],
['Quantos jogos Toninho Cerezo fez pelo Galo?','451',['368','475','684'],'368 são de Éder, 475 de Reinaldo e 684 de João Leite.'],
['Quantas vezes Cerezo ganhou a Bola de Ouro do Brasileirão?','2',['1','3','4'],'E quatro vezes a Bola de Prata.'],
['De que clube Éder Aleixo veio para o Galo?','Grêmio',['América','Internacional','Santos'],'O América foi onde ele começou.'],
['Que técnico transformou Gilberto Silva em volante?','Carlos Alberto Parreira',['Levir Culpi','Emerson Leão','Felipão'],'Até então, ele era zagueiro.'],
['De onde vem o apelido Mancini?','De Mansinho, como a avó o chamava',['Do técnico Roberto Mancini','Do sobrenome da mãe','De uma rua de Ipatinga'],'Um treinador da base achou que Mansinho não era nome de jogador.'],
['Contra quem Lucas Pratto fez o primeiro gol oficial pelo Galo?','Tupi',['Caldense','Santa Fé','Shakhtar Donetsk'],'Contra o Shakhtar foi amistoso.'],
['Para que clube o Galo vendeu Lucas Pratto em 2017?','São Paulo',['River Plate','Vélez Sarsfield','Grêmio'],'Por 6,2 milhões de euros.'],
['Quem é o segundo técnico com mais jogos pelo Galo?','Procópio Cardoso',['Levir Culpi','Cuca','Barbatana'],'328 jogos. Telê tem 434.'],
['Quem é o quarto maior artilheiro do Galo, com 168 gols?','Guará',['Said','Ubaldo','Lucas Miranda'],'Só Reinaldo, Dadá e Mário de Castro fizeram mais.'],
['Quem marcou para o Galo na volta da final da Copa do Brasil de 2016?','Cazares',['Robinho','Lucas Pratto','Luan'],'1 a 1 na Arena do Grêmio, já nos acréscimos.'],
['Quem fez o único gol do Galo na final da Copa do Brasil de 2024?','Alan Kardec',['Hulk','Paulinho','Eduardo Vargas'],'No 3 a 1 do Maracanã.'],
['Quem fez o gol do Flamengo na Arena MRV, na final de 2024?','Gonzalo Plata',['Gabigol','Arrascaeta','Bruno Henrique'],'1 a 0, no segundo tempo.'],
['Quantas pessoas foram expulsas na final do Mineiro de 2026?','23',['11','15','30'],'O jogo acabou numa briga geral, recorde do futebol brasileiro.'],
['Em que país o Galo empatou em 3 a 3 logo antes de fechar a excursão de 1950 em Paris?','Luxemburgo',['Bélgica','Áustria','Suíça'],'Contra o Union Luxemburgo.'],
['Para que Copa a Seleção treinou na Vila Olímpica do Galo?','1982',['1970','1978','1994'],'A Vila Olímpica foi construída em 1973.'],
['Quem eliminou o Galo na semifinal do Brasileirão de 2001?','São Caetano',['Athletico-PR','Fluminense','Grêmio'],'2 a 1, com Mancini do outro lado.'],
['Quantas cobranças teve a disputa da Supercopa de 2022?','24',['12','16','20'],'Terminou em 8 a 7.'],
['Contra quem Bernard fez três gols na Libertadores de 2013?','Arsenal de Sarandí',['The Strongest','São Paulo','Tijuana'],'5 a 2 na Argentina.'],
['Contra quem Jô estreou, e marcou, pelo Galo?','Bahia',['Vasco','Flamengo','Palmeiras'],'De pênalti, em 2012.'],
['Que bicho ganhou nome científico em homenagem a Ronaldinho, em 2012?','Uma abelha',['Uma borboleta','Uma perereca','Uma aranha'],'A homenagem veio de pesquisadores de Minas.'],
['Quem o Galo eliminou nas quartas do Brasileirão de 1999?','Cruzeiro',['Vitória','São Paulo','Guarani'],'Com duas vitórias.'],
['Quem fez três gols no Londrina na semifinal do Brasileirão de 1977?','Reinaldo',['Ziza','Serginho','Marcelo Oliveira'],'Ziza fez o outro, de pênalti.']
);
X.vf.push(
['Jô fez gol na final da Libertadores de 2013.',1,'Foi o primeiro do 2 a 0 no Mineirão.'],
['O Galo venceu a Copa do Brasil de 2016.',0,'Perdeu a final para o Grêmio.'],
['Hulk converteu dois pênaltis na mesma disputa da Supercopa de 2022.',1,'A série teve 24 cobranças, e ele bateu duas vezes.'],
['Reinaldo foi campeão brasileiro pelo Galo.',0,'Foi vice em 1977 e em 1980.'],
['Mário de Castro era médico.',1,'Trabalhou 22 anos em Formiga.'],
['A maior goleada do clássico contra o Cruzeiro é do Galo.',1,'9 a 2, em 1927.'],
['Ronaldinho estreou pelo Galo com a camisa 10.',0,'Estreou com a 49.'],
['Dadá Maravilha marcou contra o Botafogo o gol do título de 1971.',1,'1 a 0 no Maracanã.']
);
R.vf.push(
['Reinaldo jogou pelo Cruzeiro.',1,'Duas partidas no Brasileirão de 1986, as duas 0 a 0.'],
['Éder Aleixo ganhou uma Copa do Brasil pelo Cruzeiro.',1,'Em 1993.'],
['Leonardo Silva errou o pênalti dele na final de 2013.',0,'Ele fez o quarto. O Galo não errou nenhum.'],
['O Galo empatou os dois jogos com o Boca em 2021.',1,'Dois 0 a 0, e a vaga veio nos pênaltis.'],
['Telê Santana era o técnico na final de 1977.',0,'Era Barbatana.'],
['Dadá foi artilheiro do Mineiro quatro vezes pelo Galo.',1,'Em 1969, 1970, 1972 e 1974.'],
['O Galo saiu perdendo no 4 a 1 sobre o Lanús em 1997.',1,'Ibagaza abriu o placar, e o Galo virou.'],
['Guilherme fez os 28 gols de 1999 em menos jogos que Reinaldo em 1977.',0,'Guilherme jogou 29 vezes, e Reinaldo, 18.'],
['O Galo já foi vice do Brasileirão de pontos corridos duas vezes.',1,'Em 2012 e em 2015.'],
['Toninho Cerezo jogou pelo Cruzeiro.',1,'Em 1994, e ajudou a salvar o time do rebaixamento.']
);
R.ev.push([1926,'Mário de Castro estreia com três gols no América'],[1927,'9 a 2 no Palestra Itália'],[1931,'Mário de Castro para de jogar aos 26 anos'],[1972,'Primeira Libertadores do Galo'],[1974,'Dadá vira o maior artilheiro do clube'],[1975,'Toninho Cerezo vira titular'],[1985,'Último jogo de Reinaldo pelo Galo'],[1986,'Galo tira o Cruzeiro nas quartas do Brasileirão'],[2000,'Gilberto Silva troca o América pelo Galo'],[2007,'O Dia do Atleticano vira lei'],[2016,'Vice da Copa do Brasil contra o Grêmio'],[2026,'Final do Mineiro termina com 23 expulsos']);
/* escalações: o desenho dá o lugar em campo; a letra é a posição */
const D={433:'G50,90 L84,70 Z62,74 Z38,74 L16,70 V34,54 V66,54 M50,38 A82,28 A18,28 C50,14',442:'G50,90 L84,70 Z62,74 Z38,74 L16,70 V34,55 V66,55 M30,37 M70,37 C36,16 C64,16',343:'G50,90 Z76,74 Z50,76 Z24,74 L87,54 V62,56 V38,56 L13,54 A81,29 A19,29 C50,14',4132:'G50,90 L84,70 Z62,74 Z38,74 L16,70 V50,58 V25,48 V75,48 A81,26 A19,26 C50,14'};
const E=(t,s2,d,s,f)=>{const p=D[d].split(' ');X.escal.push({t,s2,s:s.split(', ').map((n,i)=>[p[i][0],n,...p[i].slice(1).split(',').map(Number)]),f:f.split(', ')})};
E('Libertadores 2013','Olimpia 2 x 0 Galo, primeiro jogo da final',433,'Victor, Marcos Rocha, Leonardo Silva, Réver, Richarlyson, Pierre, Josué, Ronaldinho, Luan, Diego Tardelli, Jô','Bernard, Michel, Júnior César, Gilberto Silva, Guilherme');
E('Recopa 2014','Lanús 0 x 1 Galo, primeiro jogo',442,'Victor, Marcos Rocha, Leonardo Silva, Jemerson, Emerson Conceição, Pierre, Leandro Donizete, Ronaldinho, Maicosuel, Diego Tardelli, André','Réver, Jô, Luan, Dátolo, Josué');
E('Recopa 2014','Galo 4 x 3 Lanús, Mineirão',442,'Victor, Marcos Rocha, Leonardo Silva, Réver, Emerson Conceição, Pierre, Leandro Donizete, Ronaldinho, Maicosuel, Diego Tardelli, Jô','Jemerson, André, Luan, Dátolo, Guilherme');
E('Copa do Brasil 2014','Galo 2 x 0 Cruzeiro, Independência',433,'Victor, Marcos Rocha, Leonardo Silva, Jemerson, Douglas Santos, Leandro Donizete, Josué, Dátolo, Luan, Carlos, Diego Tardelli','Rafael Carioca, Pierre, Edcarlos, Marion, Dodô');
E('Copa do Brasil 2021','Galo 4 x 0 Athletico-PR, Mineirão',433,'Everson, Mariano, Igor Rabello, Junior Alonso, Guilherme Arana, Allan, Jair, Zaracho, Hulk, Keno, Diego Costa','Eduardo Vargas, Nacho Fernández, Savarino, Guga, Tchê Tchê');
E('Copa do Brasil 2016','Galo 1 x 3 Grêmio, Mineirão',433,'Victor, Carlos César, Gabriel, Erazo, Fábio Santos, Leandro Donizete, Júnior Urso, Cazares, Maicosuel, Robinho, Lucas Pratto','Marcos Rocha, Luan, Hyuri, Clayton, Edcarlos');
E('Copa do Brasil 2016','Grêmio 1 x 1 Galo, Porto Alegre',4132,'Victor, Marcos Rocha, Gabriel, Erazo, Fábio Santos, Rafael Carioca, Leandro Donizete, Júnior Urso, Luan, Robinho, Lucas Pratto','Cazares, Maicosuel, Carlos César, Clayton, Edcarlos');
E('Libertadores 2024','Galo 1 x 3 Botafogo, Buenos Aires',343,'Everson, Lyanco, Rodrigo Battaglia, Junior Alonso, Gustavo Scarpa, Fausto Vera, Alan Franco, Guilherme Arana, Hulk, Paulinho, Deyverson','Eduardo Vargas, Bernard, Mariano, Zaracho, Rubens');
E('Copa do Brasil 2024','Flamengo 3 x 1 Galo, Maracanã',343,'Everson, Lyanco, Rodrigo Battaglia, Junior Alonso, Gustavo Scarpa, Alan Franco, Otávio, Rubens, Paulinho, Guilherme Arana, Hulk','Zaracho, Deyverson, Bernard, Alan Kardec, Eduardo Vargas');
E('Brasileirão 1999','Galo 3 x 2 Corinthians, primeiro jogo da final',442,'Kléber, Bruno, Cláudio Caçapa, Galván, Ronildo, Gallo, Valdir, Belletti, Robert, Marques, Guilherme','Velloso, Mancini, Lincoln, Adriano, Edgar');
E('Brasileirão 1999','Corinthians 0 x 0 Galo, terceiro jogo da final',442,'Velloso, Bruno, Cláudio Caçapa, Galván, Ronildo, Gallo, Valdir, Belletti, Robert, Lincoln, Guilherme','Kléber, Marques, Mancini, Hernani, Adriano');
E('Brasileirão 1980','Flamengo 3 x 2 Galo, Maracanã',442,'João Leite, Orlando, Osmar, Luizinho, Jorge Valença, Chicão, Toninho Cerezo, Palhinha, Pedrinho, Reinaldo, Éder Aleixo','Geraldo, Silvestre, Marcos Vinícius, Vantuir, Ziza');
E('Brasileirão 1977','Galo 0 x 0 São Paulo (2 a 3 nos pênaltis), Mineirão',442,'João Leite, Alves, Márcio, Vantuir, Valdemir, Toninho Cerezo, Ângelo, Marcelo Oliveira, Serginho, Caio Cambalhota, Ziza','Reinaldo, Paulo Isidoro, Joãozinho Paulista, Heleno, Ortiz');
E('Brasileirão 1977','Galo 4 x 2 Londrina, semifinal no Mineirão',433,'João Leite, Alves, Márcio, Vantuir, Valdemir, Ângelo, Paulo Isidoro, Marcelo Oliveira, Serginho, Ziza, Reinaldo','Toninho Cerezo, Caio Cambalhota, Heleno, Joãozinho Paulista, Ortiz');
E('Brasileirão 1971','Galo 1 x 0 São Paulo, triangular final',442,'Renato, Humberto Monteiro, Grapete, Vantuir, Oldair, Vanderlei, Humberto Ramos, Ronaldo, Romeu Cambalhota, Dadá Maravilha, Beto','Lola, Tião, Spencer, Ângelo, Mazurkiewicz');
E('Conmebol 1997','Galo 1 x 1 Lanús, Mineirão',433,'Taffarel, Bruno, Neguete, Sandro Barbosa, Dedê, Roberto, Hernani, Jorginho, Marques, Almir, Valdir','Doriva, Sandro Blum, Edgar, Cairo, Lincoln');
E('Mineiro 1927','Galo 9 x 2 Palestra Itália, a maior goleada do clássico',433,'Oswaldo, Chiquinho, Hugo Jacques, Ivo Melo, Brant, Franco, Getulinho, Getúlio, Jairo, Said, Mário de Castro','Guará, Kafunga, Ubaldo, Nívio, Zé do Monte');
E('Mineiro 2026','Cruzeiro 1 x 0 Galo, a final dos 23 expulsos',433,'Everson, Natanael, Ruan, Vitor Hugo, Renan Lodi, Alan Franco, Victor Hugo, Bernard, Mamady Cissé, Dudu, Hulk','Junior Alonso, Lyanco, Gustavo Scarpa, Igor Gomes, Mateo Cassierra');
X.quem.push(
{n:'Gilberto Silva',p:['Fraturei a tíbia no meu primeiro ano de Galo.','Parreira me passou da zaga para volante.','Do Galo, fui para o Arsenal.','Voltei em 2013 e fui campeão da Libertadores.','Fui titular nos sete jogos do penta, em 2002.']},
{n:'Mancini',p:['Meu apelido vem de Mansinho, como minha avó me chamava.','Estreei contra o Ipatinga, em 1999.','Eliminei o Galo em 2001, jogando pelo São Caetano.','Voltei em 2011, depois de rodar pela Itália.','Fui bicampeão mineiro em 1999 e 2000, com apelido de italiano.']},
{n:'Jô',p:['Cheguei em 2012, vindo do Internacional.','Fui reserva de Fred na Seleção.','Fiz três gols no São Paulo pela Libertadores de 2013.','Fui o artilheiro da Libertadores de 2013.','Abri o 2 a 0 sobre o Olimpia no Mineirão.']},
{n:'Lucas Pratto',p:['Marquei na estreia oficial, contra o Tupi.','Fiz três gols no São Paulo ainda no primeiro tempo, em 2015.','Fui eleito o craque do Mineiro de 2015.','Fui vendido ao São Paulo em 2017.','Sou o centroavante argentino do vice de 2015.']},
{n:'João Leite',p:['Joguei a semifinal de 1977 contra o Londrina.','Defendi as cobranças de Getúlio e Chicão numa final de Brasileirão.','Fui titular nas duas finais de 1980 contra o Flamengo.','No jogo de 1981 com o Flamengo, aleguei lesão, e Wright não quis parar.','Sou quem mais jogou pelo Galo: 684 vezes.']},
{n:'Taffarel',p:['Leão me barrou por um tempo no Galo.','Cheguei do Parma.','Levei um gol de Ibagaza num 4 a 1 na Argentina.','Era o goleiro do título da Conmebol de 1997.','Fui o goleiro do tetra, em 1994.']}
);
X.con.push(
[['Titulares na final de 1977',['Alves','Márcio','Valdemir','Ziza']],['Titulares nas finais de 1999',['Cláudio Caçapa','Galván','Gallo','Belletti']],['Titulares na final de 2024',['Lyanco','Battaglia','Deyverson','Paulinho']],['Jogaram o 9 a 2 de 1927',['Said','Jairo','Brant','Getúlio']]],
[['Caíram para o Galo em 2013',['Tijuana','São Paulo','Newell\'s Old Boys','Olimpia']],['Enfrentaram o Galo na Europa em 1950',['Hamburgo','Schalke 04','Anderlecht','Rapid Viena']],['Venceram o Galo em final nacional ou da Libertadores',['Grêmio','Flamengo','Corinthians','Botafogo']],['Reinaldo jogou lá depois do Galo',['Palmeiras','Rio Negro','Häcken','Telstar']]],
[['Gols dos maiores artilheiros',['255','211','195','168']],['Jogos pelo clube',['684','475','451','368']],['Taças nacionais do Galo',['1971','2014','2021','2022']],['Anos de vice nacional',['1980','1999','2012','2016']]],
[['Goleiros',['Everson','Velloso','Renato','Kléber']],['Técnicos',['Barbatana','Sampaoli','Gabriel Milito','Levir Culpi']],['Atacantes ou meias estrangeiros',['Eduardo Vargas','Nacho Fernández','Dátolo','Cazares']],['Zagueiros',['Jemerson','Grapete','Luizinho','Igor Rabello']]],
[['Gols nas finais de 2013 e 2014',['Jô','Leonardo Silva','Luan','Dátolo']],['Gols nas finais de 2021 e 2022',['Hulk','Keno','Eduardo Vargas','Nacho Fernández']],['Gols na final de 1997',['Bruno','Hernani','Valdir','Jorginho']],['Gols nos anos 1960 e 1970',['Oldair','Dadá Maravilha','Amaury Horta','Reinaldo']]]
);
}
