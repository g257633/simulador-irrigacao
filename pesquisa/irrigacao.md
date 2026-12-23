# Irrigação agrícola para um simulador 3D: cinco sistemas e parâmetros de campo

**Relatório 1. Fontes consultadas em 23/12/2026.**

**Resumo em uma frase:** os cinco sistemas mais representativos para o simulador são **pivô central, aspersão convencional, gotejamento, autopropelido com carretel e microaspersão**; a irrigação por sulcos fica de fora pelo critério principal de adoção no Brasil, embora a irrigação superficial seja muito relevante no mundo.

**Critério de escolha, em ordem de peso:**

1. **Área irrigada no Brasil** no Censo Agropecuário 2017, que é a estatística nacional mais desagregada por método [S1][S2].
2. **Número de estabelecimentos** que usam o método, como checagem de alcance na agricultura brasileira.
3. **Peso mundial**: aspersão e irrigação localizada têm forte presença global; os dados mundiais não separam bem carretel, microaspersão e sulcos, e digo isso explicitamente.
4. **Distinção de desenho e de hidráulica** para o simulador 3D: assinatura visual reconhecível e controles próprios.

**Regra de leitura deste relatório:** chamo de **consolidada** a relação geométrica ou de balanço de massa (área do círculo, número de emissores, volume, tempo, lâmina); chamo de **faixa empírica** ou **estimativa de projeto** todo valor que depende de solo, cultura, clima, fabricante ou manejo. Nenhuma faixa é garantia de campo.

---

## 1. Quem entra e quem fica de fora

### 1.1 Adoção no Brasil

O Censo Agropecuário 2017 registrou **6.694.245 ha** irrigados em **502.379 estabelecimentos**. A tabela abaixo usa os totais por método da tabela 6859 do SIDRA/IBGE [S1][S2]; os percentuais foram calculados sobre o total de 6.694.245 ha.

| Método | Área irrigada (ha) | % do total | Estabelecimentos | ha por estabelecimento | Decisão |
|---|---:|---:|---:|---:|---|
| Pivô central | 1.420.521 | 21,2% | 10.369 | 137,0 | **Selecionado** |
| Aspersão convencional (portátil, semiportátil, fixa, malha, canhão, exceto pivô) | 1.077.876 | 16,1% | 115.641 | 9,3 | **Selecionado** |
| Gotejamento | 1.017.358 | 15,2% | 139.550 | 7,3 | **Selecionado** |
| Autopropelido / carretel enrolador | 745.532 | 11,1% | 5.551 | 134,3 | **Selecionado** |
| Microaspersão | 557.542 | 8,3% | 104.217 | 5,3 | **Selecionado** |
| Sulcos | 89.599 | 1,3% | 11.370 | 7,9 | **Fica de fora** |
| Inundação (referência, não é candidato) | 1.398.506 | 20,9% | 21.146 | 66,1 | Não candidato |
| **Total Brasil** | **6.694.245** | **100,0%** | **502.379** | **13,3** |  |

Os cinco selecionados somam **4.818.829 ha**, ou **72,0% de toda a área irrigada do país**, e **375.328 estabelecimentos**, ou **74,7% dos estabelecimentos com irrigação**. A soma dos cinco também se divide assim: aspersão (pivô + convencional + autopropelido) = **3.243.929 ha (48,5%)**; irrigação localizada (gotejamento + microaspersão) = **1.574.900 ha (23,5%)**.

**Por que sulcos ficou de fora, apesar do peso mundial da irrigação superficial?** Porque o dado brasileiro não deixa dúvida: sulcos têm **89.599 ha (1,3%)**, cerca de **6,2 vezes menos área que a microaspersão** e **15,6 vezes menos que a inundação** (1.398.506 ha, 20,9%). No mundo, a FAO afirma que a irrigação superficial é o método mais difundido [S7], mas os dados globais agregam **inundação, bacia e sulco**; não localizei uma estatística mundial harmonizada e atual que isole apenas sulcos. No Brasil, o que domina a superfície é a inundação, sobretudo arroz, não o sulco. Se fossem incluir também inundação e sulcos, seriam sete métodos; para um conjunto de cinco, o critério de adoção brasileira é o mais defensável.

**Nota de sensibilidade:** se o objetivo didático fosse ter um sistema de superfície por gravidade, **sulcos seria o substituto natural da microaspersão**, pois pivô, convencional, gotejamento e autopropelido têm áreas muito maiores. Não fiz essa troca porque o enunciado pede os cinco mais representativos e porque sulcos representam pouco mais de 1% da área irrigada brasileira.

### 1.2 Adoção no mundo

| Indicador | Valor | Leitura |
|---|---:|---|
| Área equipada para irrigação no Brasil | **8,2 Mha** em 2019 | 6º maior do mundo, atrás de China e Índia (~70 Mha cada), EUA (26,7), Paquistão (20,0) e Irã (8,7); dados FAO 2020 citados pela ANA [S3]. O número é maior que o do Censo 2017 por ano, método e conceito de área equipada. |
| Base ICID de 46 países, anos de referência de 1999 a 2017 | **231,906 Mha** de área irrigada total declarada | Base heterogênea, mas útil para ordem de grandeza [S4]. |
| Aspersão na base ICID | **38,205 Mha** (16,5% da área declarada) | Inclui pivô central, convencional, carretel e outros aspersores. |
| Microirrigação na base ICID | **14,412 Mha** (6,2%) | Inclui gotejamento e microaspersão; os países não separam os dois. |
| Aspersão + microirrigação | **52,622 Mha** (22,7%) | Os outros 77,3% não são todos sulcos: incluem irrigação superficial, inundação e métodos não classificados. |
| Brasil na base ICID | **4,478 Mha** em aspersão + micro (77,3% dos 5,797 Mha da base; dado de 2013) | 4º maior área somada da tabela, atrás de EUA, China e Índia [S4]. Não usar esse total para substituir o Censo 2017. |

**O que não encontrei:** uma estatística global recente, harmonizada e aberta com a divisão exata entre **aspersão convencional, pivô central, carretel, gotejamento, microaspersão e sulcos**, como a do IBGE faz no Brasil. A ICID fornece uma base declarada por país, com anos diferentes; a FAO diz que a superfície é o método mais difundido, mas agrega sulco, bacia e inundação [S4][S7]. Portanto, não inventei percentuais mundiais para cada um dos seis candidatos.

### 1.3 O que a ANA mostra sobre a expansão recente

A ANA, no Atlas Irrigação 2021, destaca que, entre 2006 e 2019, os grupos mais eficientes no uso da água, **irrigação localizada (gotejamento + microaspersão) e pivô central**, representaram cerca de **70% do incremento de área irrigada mecanizada**; o **carretel enrolador (hidro roll)** respondeu por cerca de **15%** desse incremento [S3]. Isso reforça a escolha dos cinco e mostra que eles não são só área antiga: são também a frente de expansão.

---

## 2. O que fica fixo e o que varia no desenho do solo e das plantas

Esta é a decisão mais importante para o simulador não parecer um brinquedo que derrete o campo.

| Elemento | Fica fixo | Varia | Implicação prática |
|---|---|---|---|
| Relevo, taludes, limites do talhão e malha do terreno | Sim | Não | O mesmo terreno serve aos cinco sistemas. Não crie uma nova malha de solo para cada método. |
| Camadas de solo, textura, cor e profundidade radicular | Sim | No máximo, o teor de umidade mostrado por cor ou transparência | A textura entra como parâmetro de cálculo (bulbo molhado, infiltração), não como deformação da malha. |
| Fileiras, espaçamento, porte e arquitetura das plantas | Sim | Apenas estado de umidade, molhamento foliar e, se quiser, leve indicador de estresse hídrico | Não mude folhas, porte ou geometria das plantas ao ligar a irrigação. Modelos de planta ficam iguais; muda o material ou a cor. |
| Posição da captação, casa de bombas, quadros e reservatórios | Fixa no cenário | Estado ligado/desligado, nível e vazão | Pode haver uma posição genérica de captação comum aos sistemas. |
| Água aplicada | – | Jatos, gotas, giro de aspersores, faixa molhada, poças, frente de umedecimento, névoa e evaporação | Estes são efeitos de partícula, shader e overlay, não nova geometria do terreno. |
| Máquinas móveis | Trilhos, faixas de carreadores e centro do pivô | Rotação do pivô, deslocamento do carrinho e enrolamento da mangueira, troca de posição das laterais portáteis | O pivô gira em torno do ponto fixo; o carretel anda ao longo de uma faixa; a aspersão convencional portátil troca de posição. |
| Umidade do solo | Malha e camadas | Frente de molhamento, bulbo molhado, profundidade e largura molhada | Desenhe como mancha translúcida ou camada de umidade; não escave o solo a cada irrigação. |

**Regra de ouro para as cinco cenas:**

- **Solo e plantas são o cenário comum e estático.** O que muda entre sistemas é o equipamento, o caminho da água, o padrão de molhamento e os controles.
- **Gotejamento e microaspersão:** as linhas laterais, gotejadores e hastes ficam fixos; variam vazão, abertura de setores, diâmetro do bulbo molhado e umidade. O bulbo pode crescer e contrair no shader, mas o solo não se deforma.
- **Pivô central:** centro, raio, torres e sulcos das rodas são fixos; variam ângulo, velocidade, vazão, setor irrigado e cortina de água. A área circular do pivô é fixa; o braço é que gira.
- **Aspersão convencional:** no sistema portátil ou semiportátil, as laterais podem ser trocadas de posição entre jogadas; a malha de solo e as fileiras não mudam. No sistema fixo, tudo fica parado e só a água varia.
- **Autopropelido:** os carreadores e o comprimento das faixas são fixos; variam posição do carrinho, quantidade de mangueira no carretel, ângulo do canhão, jato e faixa molhada. Terminada a faixa, o conjunto todo salta para a próxima, não a planta.
- **Se o usuário trocar de cultura ou de espaçamento**, recarregue um template fixo novo. Não tente animar a planta mudando de forma em tempo real.

Pontos que **não** devem variar com o sistema: inclinação do terreno, borda do talhão, posição das árvores ou fileiras, sombreamento das copas e profundidade do sistema radicular. Isso mantém a comparação honesta entre os cinco sistemas no mesmo talhão.

---

## 3. Os cinco sistemas em detalhe

### 3.1 Aspersão convencional

**Como funciona.** Uma motobomba pressuriza a água; adutora e linha principal levam a água até as linhas laterais, onde aspersores rotativos de impacto (ou bicos rotativos) ficam sobre tubos de subida. O jato inclinado se rompe em gotas e cobre um círculo; os círculos precisam se sobrepor para uniformizar a lâmina. Há três arranjos clássicos: **portátil** (tudo é movido), **semiportátil** (linhas laterais e aspersores são movidos, principal fica fixa) e **fixo** (nada é movido durante a operação) [S9][S5]. A FAO recomenda sobreposição de pelo menos 65% do diâmetro molhado para boa uniformidade [S5].

**Para que serve, culturas e solos.** Serve para irrigação suplementar ou plena de hortaliças, feijão, milho, café, pastagens, frutícolas e culturas anuais em áreas pequenas e médias, e também para resfriamento e proteção contra geada quando o sistema é fixo e dimensionado para isso [S9][S5]. Adapta-se a relevo com declive e à maioria dos solos cultiváveis, desde que a intensidade de aplicação fique abaixo da infiltração básica do solo para não empoçar nem escoar. Solos que encrostam fácil pedem gotas menores e aspersores de menor porte; vento forte e ar quente e seco aumentam deriva e evaporação [S5][S9]. Canhões grandes não são recomendados para hortaliças delicadas ou para solos sensíveis à compactação superficial [S9].

**O que precisa aparecer no modelo 3D para ser reconhecido de longe:**

- Uma grade de tubos metálicos ou de PVC no solo, com trechos retos e conexões rápidas, lembrando tubos de 6 m [S9].
- Vários aspersores de impacto acima da cultura, em hastes de 0,5 a 1,0 m, com braço oscilante e bico; não são microaspersores baixos.
- Leques de água inclinados, circulares, se sobrepondo, formando uma malha de pequenos arcos e não uma cortina contínua.
- Linha principal ou adutora saindo da motobomba, com registro e manômetro na cabeça.
- Se for portátil, mostrar a possibilidade de posições alternativas das laterais; no sistema fixo, a grade fica permanente.
- Escala reconhecível: espaçamento típico de 12 a 24 m, não fileiras de 1 m.

**Faixas para os controles do simulador:**

| Controle | Faixa usual | Valor de exemplo | Observação |
|---|---:|---:|---|
| Vazão por aspersor | 0,5 a 8 m³/h | 2,7 m³/h | Pequeno < 1; médio 1 a 6; grande > 6 m³/h [S9]. |
| Pressão de serviço | 15 a 70 mca (1,5 a 7 bar) | 30 mca | Pequeno 150 a 250 kPa; médio 200 a 400 kPa; grande 400 a 700 kPa [S9]. |
| Espaçamento entre aspersores e entre laterais | 12 × 12 a 18 × 24 m | 18 × 18 m | Múltiplos de 6 m; a FAO cita 9 a 24 m ao longo da lateral [S5][S9]. |
| Diâmetro molhado por aspersor | 24 a 60 m (porte médio) | 36 m | O espaçamento é escolhido como fração do diâmetro molhado conforme o vento [S9]. |
| Número de aspersores ativos | 6 a 60 | 30 (5 laterais × 6) | O bloco ativo do exemplo tem 0,972 ha. |
| Lâmina líquida por evento | 4 a 10 mm | 6 mm | Depende de solo, cultura e evapotranspiração. |
| Eficiência de aplicação | 0,50 a 0,90 | 0,75 | Ver discussão abaixo. |
| Velocidade do vento | 0 a 8 m/s | 1,5 m/s | Acima de 6 m/s, a própria Embrapa recomenda outro método [S9]. |
| Intensidade de aplicação | 5 a 15 mm/h, podendo chegar a 25 mm/h em arranjos curtos de hortaliças | 8,3 mm/h | Deve ficar abaixo da infiltração básica do solo [S9][S5]. |

**Vento (faixa empírica, adaptada da Tabela 5 da Embrapa [S9]):** para jato normal (27° a 32°), o espaçamento entre aspersores ao longo da lateral cai de 60% do diâmetro molhado (vento < 0,5 m/s) para 50% (0,5 a 2 m/s), 40% (2 a 4 m/s), 30% (4 a 6 m/s); entre laterais, cai de 70% para 60%, 50% e 40%. Para jato raso ou médio, os valores mudam; use a tabela original ou uma tabela equivalente. Acima de 6 m/s, não insista na aspersão convencional.

**Eficiência e perdas.** A FAO usa 75% como valor indicativo para aspersão em boas condições [S8]; a Embrapa fala em valores aceitáveis de 70% a 80% para sistemas convencionais, com tabela de 50% a 90% dependendo do subtipo e do clima [S9]; a ANA adota 80% como referência em boas condições de operação [S3]. Para o simulador, o padrão de 75% é conservador e didático. As perdas incluem evaporação e arraste pelo vento, além de percolação profunda e escoamento por desuniformidade; a evaporação direta do jato pode chegar a cerca de 10% e aumentar muito com vento e ar seco [S10].

**No 3D:** os aspersores e as linhas podem mudar de posição entre jogadas no sistema portátil; o solo, as fileiras e o relevo ficam fixos. A sobreposição dos leques e a faixa efetivamente molhada variam com pressão e vento.

---

### 3.2 Pivô central

**Como funciona.** Uma única linha lateral de tubos e treliças, com aspersores ou bicos, é apoiada em torres com rodas e gira em torno de um ponto central fixo. Cada torre tem motor e redutor; a velocidade da última torre, controlada em percentual de tempo ligado/desligado no painel central, determina o tempo de revolução e a lâmina aplicada. A água chega pelo centro, passa pela linha e sai por bicos pendentes ou aspersores; frequentemente há um lance em balanço com canhão na extremidade [S9][S11][S20]. Os vãos usuais ficam entre 34 e 62 m e a altura da linha é de cerca de 3 a 4 m, ajustável à cultura [S11][S20].

**Para que serve, culturas e solos.** É o sistema mecanizado de maior expressão no Brasil, usado em grãos (soja, milho, feijão, algodão), café, cana, pastagens e hortaliças de grande escala (batata, cebola, cenoura, alho, tomate industrial) [S3][S9]. Funciona melhor em áreas grandes, planas a suavemente onduladas, e em solos cuja infiltração aceite a intensidade de aplicação. A orientação clássica da Embrapa é usar bicos de baixa pressão em solos arenosos de alta infiltração, aspersores de pressão média em solos francos e de pressão maior em solos argilosos de infiltração lenta; isso é orientação de projeto, não regra rígida [S11]. O pivô deixa cantos sem irrigar, a menos que use braço de canto ou sistema separado [S20].

**O que precisa aparecer no modelo 3D para ser reconhecido de longe:**

- Um braço reto, comprido, formado por treliças em A e tubulação, girando ao redor de uma base de concreto no centro.
- Várias torres com duas rodas grandes cada, motores e redutores junto às rodas, e rodas alinhadas em círculo; de longe, a silhueta de "lagarta articulada" é inconfundível.
- Bicos ou aspersores pendurados sob a linha, a 2,5 a 4 m do solo, com cortina de água para baixo; pode haver canhão na ponta.
- Rastro molhado em arco atrás do braço e circunferência do pivô; a área seca fora do círculo e os cantos também ajudam a leitura.
- Centro com tubo vertical, anéis coletores, painel de comando e adutora enterrada ou visível.
- Para simular pivô rebocável, mostrar rodas também no ponto central; para pivô de canto, o braço extra abrindo no canto.

**Faixas para os controles do simulador:**

| Controle | Faixa usual | Valor de exemplo | Observação |
|---|---:|---:|---|
| Raio molhado | 100 a 600 m no Brasil; há pivôs de meia milha (~790 m, ~200 ha) nos EUA | 500 m | Área = πR² / 10.000; R = 500 m dá 78,54 ha. Vãos típicos de 34 a 62 m [S20]; a Embrapa cita lateral de 100 a 600 m [S9]. |
| Vazão total | 10 a 300 m³/h, proporcional à área | 160 m³/h | Para 78,5 ha e 8 mm por volta em 39,3 h. Não é vazão por bico: cresce do centro para a borda. |
| Pressão nos bicos | 7 a 35 mca | 20 mca | Bicos de baixa pressão usam cerca de 7 a 20 mca; sistemas acima da cobertura citam 17 a 31 mca [S9][S11][S20]. |
| Percentual do temporizador | 2% a 100% | 48% | O painel varia a velocidade da última torre; 100% é movimento contínuo [S20]. |
| Velocidade máxima da última torre | 1,8 a 3,0 m/min (até ~7 m/min em modelos rápidos) | 2,8 m/min | Tabelas da Texas A&M com acionamento elétrico/hidráulico [S20]. A velocidade efetiva do exemplo é 1,33 m/min, ou 48%. |
| Lâmina líquida por dia | 4 a 10 mm/dia | 6,8 mm | É demanda da cultura; a lâmina bruta por volta fica em 5 a 15 mm. |
| Eficiência de aplicação | 0,75 a 0,92 | 0,85 | Embrapa: 80% a 90% aceitável; ANA: 85% de referência; Toledo et al.: média 91,3% (88,4% a 94,9%) em testes de MG [S3][S9][S12]. |
| Vento | 0 a 8 m/s | 2 m/s | Testes da Texas A&M: perda por evaporação de 17% com vento de 24 km/h e acima de 30% com 32 km/h, para emissores acima da cobertura [S20]. |

**Eficiência e perdas.** O valor de referência da ANA é 85% [S3]; a Embrapa recomenda 80% a 90% como aceitável [S9]; em campo, Toledo et al. mediram média de 91,3% em pivôs de Minas Gerais, com 88,4% a 94,9% [S12]. As perdas principais são evaporação e deriva (muito sensíveis ao vento), percolação profunda e escoamento em solos de baixa infiltração. A uniformidade piora se a pressão nos bicos fica fora da faixa, se há entupimento ou se a velocidade é alta demais.

**No 3D:** o centro, o raio e o círculo são fixos; o braço gira, as rodas rolam, os bicos lançam cortinas de gotas e o rastro molhado avança. A cultura e o solo não se movem.

---

### 3.3 Gotejamento

**Como funciona.** A água passa por uma cabeça de controle (bomba, filtros, válvulas, medidor de vazão e, muitas vezes, injetor de fertilizante) e segue por linha principal, derivações e linhas laterais de polietileno com gotejadores espaçados. Os emissores aplicam pequenas vazões, gota a gota, junto ao sistema radicular; o solo é molhado só em parte do volume, formando um bulbo ou uma faixa úmida. A aplicação é frequente, em geral diária ou a cada 1 a 3 dias, e pode ser fracionada em vários ciclos [S6][S17][S19].

**Para que serve, culturas e solos.** É indicado para culturas de maior valor e linhas espaçadas: hortaliças, morango, tomate, café, frutíferas, banana, cana, uva e cultivos protegidos; também para tomate e pimentão suscetíveis a doenças de parte aérea, porque não molha a folhagem [S6][S17][S9]. Funciona em quase todo solo: em solo argiloso, aplicar devagar para não empoçar; em solo arenoso, usar maior vazão ou pulsos para ampliar o bulbo molhado. Tolera melhor água salina que aspersão e é vantajoso em relevo ondulado, mas exige boa filtragem porque a passagem dos emissores é pequena [S6][S17]. Não é para arroz inundado e não protege contra geada [S6][S9].

**O que precisa aparecer no modelo 3D para ser reconhecido de longe:**

- Fileiras de tubos pretos finos de polietileno correndo junto às plantas, sobre o solo ou logo abaixo da superfície, sem jatos de água.
- Gotejadores embutidos ou sobre a linha a cada 0,2 a 0,6 m, e microgotas caindo lentamente ou pontos úmidos contínuos ao longo da linha.
- Cabeça de controle com filtros (caixa de areia, filtros de disco ou tela), tanque de fertirrigação, injetor Venturi, registros e manômetros; é o ponto onde se vê que é gotejamento, não aspersão.
- Linhas laterais paralelas ao longo das fileiras de cultura; em árvores, uma ou mais linhas por fileira, com gotejadores junto ao tronco.
- Manchas úmidas escuras e contínuas ao longo das linhas, sem névoa e sem molhar toda a superfície.
- Se for subsuperficial, mostrar o tubo enterrado e a faixa úmida abaixo da superfície; é um modo adicional, não o padrão.

**Faixas para os controles do simulador:**

| Controle | Faixa usual | Valor de exemplo | Observação |
|---|---:|---:|---|
| Vazão por gotejador | 0,5 a 8 L/h (comum 1 a 4 L/h) | 2,0 L/h | Catálogo Netafim de gotejadores autocompensantes: 0,7 a 3,5 L/h [S19]; a FAO cita 2 a 20 L/h para gotejamento em geral [S6]. |
| Pressão no gotejador | 5 a 15 mca (0,5 a 1,5 bar) típico; faixa de trabalho de modelos autocompensantes: 0,5 a 4 bar (5 a 41 mca) | 10 mca (1 bar) | Modelos autocompensantes mantêm vazão quase constante na faixa de trabalho [S19]. |
| Espaçamento entre linhas | 0,8 a 2,0 m | 1,2 m | Depende da cultura; em árvores, acompanha a fileira. |
| Espaçamento entre gotejadores | 0,2 a 0,6 m | 0,4 m | Catálogo Netafim trabalha com 0,15 a 0,60 m [S19]. |
| Diâmetro molhado | 0,3 a 1,0 m (faixa empírica, depende do solo) | 0,5 m | Em linhas próximas, os círculos se fundem em uma faixa úmida. |
| Fração de área molhada | 20% a 50% (empírico) | ~42% | No exemplo, faixa úmida de 0,5 m em linhas de 1,2 m: 0,5/1,2 = 42%. |
| Lâmina líquida por evento | 3 a 10 mm | 7,2 mm | Aplicação diária ou a cada 1 a 3 dias [S6]. |
| Eficiência de aplicação | 0,85 a 0,95 | 0,90 | ANA: 95% de referência; FAO: 90%; CUD mínimo aceitável > 90% [S3][S8][S16]. |
| Filtragem | 80 a 140 mesh, conforme o emissor | 120 mesh | Catálogo Netafim recomenda 120 mesh para gotejadores de 0,7 a 1,0 L/h e 80 mesh para 1,6 a 3,5 L/h [S19]; a ESALQ lista filtros de disco de 40 a 140 mesh, incluindo 120 mesh [S17]. |
| Vento | 0 a 10 m/s | 2 m/s | Praticamente sem efeito sobre a distribuição de água no solo; pode afetar evaporação da superfície molhada [S10]. |

**Eficiência e perdas.** A ANA usa 95% de referência em boas condições [S3], a FAO usa 90% [S8], e a Embrapa exige coeficiente de uniformidade de distribuição de vazão acima de 90% para gotejamento [S16]. O padrão de 90% para o simulador é razoável. As perdas vêm de evaporação do solo molhado, percolação profunda, vazamentos e, principalmente, entupimento e má manutenção dos emissores; quando o gotejador entope, a lâmina real cai sem o operador perceber.

**No 3D:** as linhas e os emissores ficam fixos; variam abertura de válvulas e setores, vazão, frente de umedecimento e umidade do solo. Não há spray nem movimento de máquina. O cabeçalho de filtragem e fertirrigação é o principal marcador visual.

---

### 3.4 Microaspersão

**Como funciona.** É da mesma família da irrigação localizada, mas o emissor é um **microaspersor**: joga água em leque, cone ou jato curto sobre uma área maior que a gota de um gotejador. Pode ser estático com difusor ou giratório; fica em haste junto ao tronco ou acima da cultura, ligado por microtubo à linha lateral de polietileno. A vazão é várias vezes maior que a de um gotejador, e o diâmetro molhado vai de cerca de 2 m a 8 m conforme o modelo [S9][S17][S18]. A frequência pode ser diária, em dias alternados ou duas vezes por semana [S16].

**Para que serve, culturas e solos.** É muito usada em pomares e culturas perenes: citros, café, banana, mamão, maçã e outras frutíferas; também em hortaliças de porte baixo (alface, cebola, cenoura) em pequenas áreas, paisagismo e campos de golfe [S9][S17][S18]. Molha uma fração maior do solo que o gotejamento e é menos exigente em filtragem, porque a passagem dos emissores é maior. Em contrapartida, produz gotas pequenas, mais sujeitas ao arraste pelo vento, e ainda precisa de hastes para manter o emissor na posição [S9][S17].

**O que precisa aparecer no modelo 3D para ser reconhecido de longe:**

- Emissores pequenos sobre hastes ou pendurados por microtubos, distribuídos um ou dois por planta, em pomar ou em fileiras largas.
- Pequenos leques, cones ou jatos rotativos junto ao tronco ou abaixo da copa, formando discos molhados separados ao redor das plantas.
- Linhas laterais de polietileno ao longo das fileiras de árvores, com derivações para cada emissor.
- Cabeça de filtragem menor que a do gotejamento; tanque de fertirrigação e registros podem aparecer.
- Em hortaliça de cobertura total, vários microaspersores espaçados de 2 a 6 m formando uma malha de pequenos leques; o padrão é diferente do aspersor de impacto grande.
- Não mostrar um único canhão gigante nem tubo gotejador sem jato: o microaspersor tem jato curto e visível.

**Faixas para os controles do simulador:**

| Controle | Faixa usual | Valor de exemplo | Observação |
|---|---:|---:|---|
| Vazão por microaspersor | 20 a 110 L/h | 70 L/h | Catálogo Netafim SuperNet: 20 a 110 L/h [S18]; modelos de maior alcance podem passar disso, mas não usei valor não confirmado. |
| Pressão de serviço | 15 a 41 mca (1,5 a 4 bar) em modelos autocompensantes; 10 a 25 mca em projetos usuais | 15 mca | A Embrapa cita 100 a 200 kPa para microaspersores [S9]; o catálogo Netafim indica 1,5 a 4 bar [S18]. |
| Espaçamento entre emissores | 2 a 6 m para cobertura total; em pomar, igual ao espaçamento da planta | 6 × 7 m, 1 emissor/planta | Exemplo da ESALQ: laranja em 6 × 7 m, 70 L/h, 15 mca e diâmetro molhado de 5 m [S17]. |
| Diâmetro molhado | 2 a 8 m | 5 m | Catálogo Netafim: 4,5 a 8 m para modelos de 20 a 110 L/h [S18]; a Embrapa fala em raio < 6 m para hortaliças [S9]. |
| Fração de área molhada | 20% a 60% (empírico) | ~47% | 238 plantas/ha × 19,63 m² de disco / 10.000 m² = 46,7%, sem sobreposição. |
| Lâmina líquida por evento | 3 a 8 mm | 5,3 mm | Lâmina bruta de 6 mm no exemplo. |
| Eficiência de aplicação | 0,78 a 0,92 | 0,88 | ANA: 90% de referência; CUD mínimo aceitável > 85% [S3][S16]. |
| Relação vazão × pressão | Modelos autocompensantes: x ≈ 0; modelos não compensantes: x ≈ 0,54 | q = 16,22 × H^0,54 (L/h, H em mca) | Ajuste empírico de um microaspersor Dantas MA70 a 15 mca: 70 L/h [S17]. |
| Filtragem | 80 a 140 mesh, conforme o modelo | 120 mesh | A ESALQ aponta que a microaspersão é menos exigente em filtragem que o gotejamento [S17]; confirme a malha no catálogo [S18]. |
| Vento | 0 a 8 m/s | 2 m/s | Gotas pequenas são facilmente transportadas pelo vento [S9]. |

**Eficiência e perdas.** A ANA usa 90% de referência [S3], a Embrapa exige CUD de vazão acima de 85% [S16] e a FAO não separa microaspersão do bloco "aspersão" em sua tabela geral de eficiência [S8]. O padrão de 88% é uma escolha intermediária para o simulador, entre a eficiência potencial alta e as perdas por vento, evaporação do solo e desuniformidade. As perdas principais são deriva e evaporação durante o jato, evaporação da superfície molhada e percolação profunda; vento forte e ar seco pioram bastante.

**No 3D:** as hastes, os microtubos e as linhas ficam fixos; variam jato, giro, vazão, raio do disco molhado e umidade. As plantas não mudam de forma; o disco molhado pode aparecer como uma mancha circular translúcida ao redor do emissor.

---

### 3.5 Autopropelido com carretel enrolador

**Como funciona.** Um único aspersor de grande porte, o **canhão hidráulico**, fica sobre um carrinho de duas rodas ligado por uma mangueira de polietileno de alta pressão a um carretel montado em chassi com rodas e acoplamento ao trator. A água de um hidrante ou linha principal entra no carretel, passa por uma turbina hidráulica que aciona o enrolamento e segue pela mangueira até o canhão. O carrinho é puxado pela própria mangueira enquanto ela é enrolada; o canhão gira cerca de 330° e irriga uma faixa. Depois de percorrer a faixa, o conjunto é rebocado para a faixa vizinha [S9][S13][S14][S15]. A propulsão é hidráulica, não há motor de combustão no carrinho.

**Para que serve, culturas e solos.** É usado em áreas retangulares, irregulares e com relevo ondulado, de médio porte. A Embrapa cita áreas retangulares de até 70 ha por conjunto [S10]. Culturas típicas: cana-de-açúcar, pastagem, batata, cebola, alho, trigo, milho, soja, café e citros; também é aplicado em fertirrigação com vinhaça e dejetos [S10][S14][S15]. É afetado por vento, produz gotas grandes que podem encrostar o solo e danificar flores ou pólen de culturas sensíveis; não é indicado para culturas delicadas nem para solos sujeitos à compactação superficial [S10][S13]. Exige mais energia que pivô e aspersão convencional [S10][S13].

**O que precisa aparecer no modelo 3D para ser reconhecido de longe:**

- Um carretel grande, de aço galvanizado, com muitas espiras de mangueira preta de polietileno, montado em chassi com duas a seis rodas e lança de engate ao trator.
- Turbina, caixa de redução, painel de controle e tubo de alimentação na entrada do carretel.
- Um carrinho separado, de duas rodas, com um canhão único grande (ou dois bocais), inclinado para cima, ligado à ponta da mangueira esticada no corredor.
- Um jato longo e alto, em arco, que molha uma faixa larga; a mangueira acompanha o carrinho e vai sendo recolhida no carretel.
- Marca no solo de uma faixa já irrigada e de uma faixa seca à frente; carreador de passagem do carrinho.
- Não confundir com pivô: aqui há um carretel e um canhão isolado viajando em linha reta, não uma linha de aspersores girando em círculo.

**Faixas para os controles do simulador:**

| Controle | Faixa usual | Valor de exemplo | Observação |
|---|---:|---:|---|
| Vazão do canhão | 14 a 120 m³/h | 30 m³/h | Modelos Bauer Rainstar T-32, E-21 e E-51: 14,1 a 41,4; 26,4 a 73,6; e 25,9 a 120,4 m³/h [S15]. |
| Pressão de serviço no canhão | 40 a 70 mca (4 a 7 bar) | 60 mca | A Embrapa enquadra aspersores de grande porte em 400 a 700 kPa [S9]; na prática, o canhão pede pressão alta e a bomba precisa vencer também mangueira, turbina e desnível. |
| Diâmetro e comprimento da mangueira | 75 a 140 mm; 75 a 420 m | 110 mm; 200 m | Modelos Bauer: 75–330 m, 110–420 m e 140–400 m [S15]; a UFFS cita 50–140 mm e 150–550 m em modelos diversos [S14]. |
| Largura da faixa | 53 a 115 m | 60 m | Modelos Bauer: 53–71, 68–90 e 74–110 m [S15]; a Embrapa cita faixa de até 115 m [S9]. |
| Velocidade de deslocamento | 5 a 80 m/h, calculada pela lâmina | 50 m/h | Não é um botão independente: resulta de Q, largura e lâmina bruta. Em 4 h para 200 m, dá 50 m/h. |
| Lâmina líquida por evento | 5 a 20 mm | 7,5 mm | Lâmina bruta de 10 mm no exemplo. |
| Tempo de mudança de faixa | 0,5 a 1,5 h | 1 h | A UFFS cita essa faixa para o reposicionamento [S14]. |
| Eficiência de aplicação | 0,60 a 0,85 | 0,75 | Embrapa: 70% a 80% aceitável; ANA: 80% de referência; UFFS e Embrapa alertam para vento e gotas grandes [S3][S9][S13]. |
| Vento | 0 a 8 m/s | 2 m/s | A largura efetiva cai com o vento: 80% do diâmetro molhado em calmaria; 70–80% abaixo de 8 km/h; 60–70% entre 8 e 17 km/h; 50–60% acima de 17 km/h [S14]. |

**Eficiência e perdas.** A ANA atribui 80% de referência em boas condições [S3]; a Embrapa considera 70% a 80% aceitável para autopropelido [S9] e a UFFS destaca alto consumo de energia, alta intensidade de aplicação e limitação em vento forte [S14]. O padrão de 75% para o simulador embute perdas por evaporação e deriva (o jato fica muito tempo no ar), além de escoamento e percolação por desuniformidade. Gotas grandes podem causar encrostamento superficial e compactação, reduzindo a infiltração.

**No 3D:** o carreador e o comprimento da faixa são fixos; variam posição do carrinho, comprimento de mangueira esticada, rotação do canhão, jato, faixa molhada e rotação do carretel. As plantas e o solo não se movem. Ao fim da faixa, o equipamento inteiro é reposicionado no próximo carreador.

---

## 4. Quadro comparativo dos cinco sistemas

### 4.1 Comparação agronômica e visual

| Sistema | Principais usos e culturas | Solos e relevo típicos | Assinatura visual de longe | Limitação que o simulador deve mostrar |
|---|---|---|---|---|
| Pivô central | Grãos, café, cana, hortaliças de grande escala, pastagem [S3][S9] | Áreas grandes, planas a suavemente onduladas; taxa de aplicação < infiltração [S11][S20] | Braço radial gigante em treliça, torres com rodas, giro em círculo, cortina de água | Cantos secos; vento e evaporação; alta demanda de água e energia por conjunto |
| Aspersão convencional | Hortaliças, feijão, milho, café, pastagem; geada e resfriamento [S9][S5] | Qualquer solo cultivável e declive, com taxa < infiltração; vento forte limita [S5][S9] | Grade de aspersores de impacto sobre hastes, leques sobrepostos, tubos no solo | Mão de obra para mover laterais; vento; molha folhagem; doenças e evaporação |
| Gotejamento | Hortaliças, frutíferas, café, banana, cana, uva, tomate, morango [S6][S17] | Quase todos os solos; argiloso devagar, arenoso com maior vazão; relevo ondulado; exige filtragem [S6] | Fileiras de tubos pretos com gotejadores, pontos úmidos, cabeça com filtros, sem spray | Entupimento; precisa filtrar e manejar; alto custo; não serve arroz inundado |
| Autopropelido / carretel | Cana, pastagem, batata, cebola, alho, trigo, milho, soja, café/citros em implantação; fertirrigação [S10][S14][S15] | Áreas retangulares ou irregulares, relevo ondulado; evitar solos que encrostam e culturas delicadas [S10][S13] | Carretel grande com mangueira, carrinho de duas rodas com canhão, jato alto e longo | Alto consumo de energia; vento; gotas grandes; menor uniformidade |
| Microaspersão | Pomares (citros, café, banana, mamão, maçã), hortaliças de pequeno porte, paisagismo [S9][S17][S18] | Quase todos os solos; menos exigente em filtragem que gotejamento; gotas pequenas sofrem com vento [S9][S17] | Hastes com microemissores sob as copas, pequenos leques e discos molhados ao redor das plantas | Vento; entupimento ainda possível; molha uma fração do solo; não substitui drenagem |

### 4.2 Parâmetros típicos para os controles

| Sistema | Vazão por emissor ou total | Pressão de serviço | Espaçamento ou cobertura | Lâmina líquida / bruta por evento | Eficiência de aplicação (faixa; padrão) |
|---|---|---|---|---|---|
| Aspersão convencional | 0,5–8 m³/h por aspersor; comum 1–6 | 15–70 mca; comum 20–40 | 12×12 a 18×24 m; diâmetro molhado 24–60 m | 4–10 mm / 5–15 mm | 0,50–0,90; padrão 0,75 [S3][S8][S9] |
| Pivô central | 10–300 m³/h no total; cresce com a área | 7–35 mca nos bicos; comum 15–25 | Raio 100–600 m; vãos 34–62 m | 4–10 mm/dia; 5–15 mm por volta | 0,75–0,92; padrão 0,85 [S3][S9][S12] |
| Gotejamento | 0,5–8 L/h por gotejador; comum 1–4 | 5–15 mca típico; 5–41 mca em autocompensantes | Linhas 0,8–2,0 m; gotejadores 0,2–0,6 m; bulbo 0,3–1,0 m | 3–10 mm / 3–11 mm | 0,85–0,95; padrão 0,90 [S3][S8][S16] |
| Microaspersão | 20–110 L/h por emissor | 15–41 mca em autocompensantes; comum 15–25 | 2–6 m em cobertura total; em pomar, espaçamento da planta; disco 2–8 m | 3–8 mm / 3–9 mm | 0,78–0,92; padrão 0,88 [S3][S9][S16][S18] |
| Autopropelido / carretel | 14–120 m³/h por canhão; comum 20–40 | 40–70 mca no canhão | Faixa 53–115 m; mangueira 75–420 m | 5–20 mm / 7–27 mm | 0,60–0,85; padrão 0,75 [S3][S9][S14][S15] |

**Leitura crítica da tabela:** as interseções entre faixas são grandes e propositais. "5 a 15 mm" não é uma recomendação única; é o intervalo em que cabem muitos solos e culturas. O simulador deve tratar o valor de exemplo como ponto de partida e deixar o usuário escolher dentro da faixa, mostrando aviso quando a intensidade de aplicação ultrapassar a infiltração básica ou quando o vento passar do limite do método.

---

## 5. Fórmulas prontas para o cálculo ao vivo

As fórmulas abaixo são as que o simulador precisa para atualizar números enquanto o usuário mexe nos controles. Elas estão em unidades de campo: área em hectares (ha), lâmina em milímetros (mm), vazão em m³/h e tempo em horas.

### 5.1 Relações consolidadas (geometria, definição e balanço)

**Área do círculo do pivô:**

$$A = \frac{\pi R^2}{10\,000}$$

com \(A\) em ha e \(R\) em m. Exemplo: \(R = 500\) m → \(A = 78{,}54\) ha.

**Área da faixa do autopropelido:**

$$A_f = \frac{L_f \, W}{10\,000}$$

com \(L_f\) o comprimento da faixa (m) e \(W\) a largura efetiva (m). O número de faixas é \(N_f = A / A_f\), arredondado para cima.

**Número de emissores:**

- Gotejamento: \(N = \dfrac{10\,000 \, A}{L_r \, S_e}\), com \(L_r\) o espaçamento entre linhas e \(S_e\) o espaçamento entre gotejadores, ambos em m.
- Microaspersão: \(N = N_{plantas} \times k_{emissores/planta}\), com \(N_{plantas} = 10\,000 A/(L_p E_p)\).
- Aspersão convencional: \(N = 10\,000 A_{bloco}/(E_a E_l)\), com \(A_{bloco}\) em ha e os espaçamentos em m.
- Pivô: não se projeta um emissor por área; a vazão por bico cresce do centro para a borda e, para cálculo de energia, usa-se a vazão total \(Q\).

**Vazão total:**

$$Q = N \, q_e \quad \text{(unidades coerentes; se } q_e \text{ em L/h, dividir por 1000 para m³/h)}$$

**Vazão por hectare do bloco ativo:**

$$q_{ha} = \frac{Q}{A_{bloco}}$$

Atenção: em gotejamento, microaspersão, aspersão convencional e autopropelido, \(A_{bloco}\) é a área irrigada naquele momento, não a área total da propriedade. Para comparar sistemas, use também a vazão por hectare do projeto inteiro, \(Q/A\).

**Lâmina bruta e líquida:**

$$L_g = \frac{L_n}{E_a}$$

com \(L_n\) a lâmina líquida que precisa ficar na zona radicular (mm) e \(E_a\) a eficiência de aplicação (decimal). A perda percentual é \(1 - E_a\). Se houver necessidade de lixiviação de sais, some a fração de lixiviação ao cálculo antes de dividir pela eficiência; o simulador pode deixar isso opcional.

**Volume bruto por evento:**

$$V_g = 10 \, A \, L_g$$

Pois 1 mm sobre 1 ha = 10 m³. O volume líquido é \(V_n = 10 A L_n\).

**Tempo de irrigação por evento:**

$$t = \frac{V_g}{Q} = \frac{10 \, A \, L_g}{Q}$$

**Tempo de revolução do pivô:**

$$t_{rev} = \frac{2\pi R}{60 \, v_{ult}}$$

com \(v_{ult}\) em m/min. A velocidade da última torre relaciona-se ao percentual do temporizador por \(v_{ult} = (\%) \times v_{max}/100\); a velocidade efetiva do exemplo é \(v_{ult} = 2\pi R/(60 t_{rev})\).

**Lâmina por passagem do autopropelido:**

$$L_{pass} = \frac{1\,000 \, Q}{W \, v_{carro}}$$

com \(Q\) em m³/h, \(W\) em m e \(v_{carro}\) em m/h. O tempo de percurso de uma faixa é \(t_f = L_f/v_{carro}\); o tempo total é \(N_f(t_f + t_{mudança})\).

**Intensidade de aplicação:**

- Aspersão convencional: \(I_a = \dfrac{1\,000 \, q_{asp}}{E_a E_l}\) em mm/h, com \(q_{asp}\) em m³/h e espaçamentos em m.
- Gotejamento em linha: \(I_a = \dfrac{q_e}{L_r S_e}\) em mm/h, com \(q_e\) em L/h e espaçamentos em m (pois 1 L/h por m² = 1 mm/h).
- Microaspersão: \(I_a = \dfrac{q_e}{A_{molhada,emissor}}\) para a taxa sobre a área molhada; a taxa média sobre o lote é \(I_{média} = Q/(10 A)\) em mm/h.
- Pivô: taxa média sobre o círculo é \(I_{média} = Q/(10 A)\) em mm/h, ou \(L_g/t_{rev}\).

**Área molhada e fração molhada:**

- Emissor isolado (microaspersor): \(A_{molhada} = \pi D_w^2/4\), com \(D_w\) o diâmetro molhado (m). A fração é \(P_w = N A_{molhada}/(10\,000 A)\), limitada a 1.
- Gotejamento em linha: quando os gotejadores estão próximos e os bulbos se fundem, aproximar a faixa molhada por \(w_{molhada} \approx D_w\) e \(P_w \approx \min(1, D_w/L_r)\); alternativamente, usar a soma de círculos sem sobreposição, deixando claro o critério.
- Aspersão, pivô e autopropelido: considerar área molhada próxima de 100% dentro do bloco ou círculo irrigado; no autopropelido, a faixa ativa é \(W L_f\).

**Relação vazão × pressão do emissor (não compensante):**

$$q(H) = q_{ref}\left(\frac{H}{H_{ref}}\right)^x$$

Modelos autocompensantes de gotejamento e muitos microaspersores têm \(x \approx 0\) dentro da faixa de pressão de trabalho; modelos não compensantes de microaspersão têm \(x \approx 0{,}5\) a \(0{,}6\) (o exemplo da ESALQ é \(x = 0{,}54\)).

### 5.2 Valores e relações empíricas (não são fórmula universal)

- **Eficiência de aplicação \(E_a\)**: depende do sistema, vento, pressão, manutenção e manejo. As faixas deste relatório vêm da FAO [S8], da ANA [S3] e da Embrapa [S9]; o valor deve ser editável.
- **Diâmetro molhado \(D_w\)** em gotejamento e microaspersão: depende de solo, vazão, número de pulsos e geometria do emissor. A faixa de 0,3 a 1,0 m para gotejamento é uma estimativa prática; para microaspersão, usar o catálogo do modelo e reduzir com vento.
- **Espaçamento e largura de faixa corrigidos pelo vento**: são tabelas empíricas, não uma equação única. Para aspersão convencional, usar a Tabela 5 da Embrapa [S9] ou equivalente; para autopropelido, usar as frações do diâmetro molhado da UFFS [S14]; para pivô, reduzir a eficiência conforme a perda por evaporação medida em vento [S20].
- **Intensidade máxima admissível**: não é uma constante do sistema; é a infiltração básica do solo, que o simulador deve pedir ao usuário. Se \(I_a > I_{inf}\), mostrar risco de empoçamento e escoamento.
- **Perdas de carga, potência de bomba e consumo de energia**: estão detalhados no Relatório 2 (`energia-agua.md`), com um modelo único para os cinco sistemas e exemplos numéricos resolvidos.

### 5.3 Dois checks rápidos de consistência

**Gotejamento, 1 ha:** linhas a 1,2 m, gotejadores a 0,4 m, \(q_e = 2\) L/h → \(N = 10\,000/(1{,}2 \times 0{,}4) = 20\,833\) emissores; \(Q = 20\,833 \times 2/1000 = 41{,}67\) m³/h; \(L_g = 7{,}2/0{,}90 = 8{,}0\) mm; \(V = 10 \times 1 \times 8 = 80\) m³; \(t = 80/41{,}67 = 1{,}92\) h; \(q_{ha} = 41{,}67\) m³/h/ha; \(P_w \approx 0{,}5/1{,}2 = 42\%\).

**Pivô, 78,54 ha:** \(R = 500\) m; \(L_g = 8\) mm; \(Q = 160\) m³/h → \(V = 10 \times 78{,}54 \times 8 = 6\,283\) m³; \(t = 39{,}27\) h; \(v_{ult} = 2\pi \times 500/(39{,}27 \times 60) = 1{,}33\) m/min; se a velocidade máxima for 2,8 m/min, o temporizador fica em \(1{,}33/2{,}8 = 48\%\); \(I_{média} = 8/39{,}27 = 0{,}204\) mm/h, ou 4,9 mm/dia contínuos.

---

## 6. Limites deste relatório

- Os dados brasileiros de adoção são de **2017** (IBGE) e a leitura de expansão da ANA usa **2019**; mudanças recentes de área não aparecem aqui. O Censo é decenal e a base mundial ICID tem anos de referência diferentes entre países [S1][S3][S4].
- **Não existe uma estatística mundial harmonizada** com a mesma desagregação de métodos do IBGE. Os 22,7% de aspersão + microirrigação da ICID referem-se à área declarada por 46 países, não ao mundo inteiro; o restante não é só sulcos.
- As faixas de vazão, pressão, espaçamento, diâmetro molhado e eficiência são **valores usuais de referência**, não especificações de um modelo comercial nem garantia de desempenho. O catálogo do fabricante e o projeto executivo prevalecem.
- A escolha dos cinco sistemas é uma decisão de escopo. Se o simulador precisar de um sistema de superfície por gravidade, sulcos é o candidato natural a entrar no lugar da microaspersão; a justificativa está na seção 1.
- Não inventei dados de adoção mundial por sistema nem fontes que não encontrei. Onde a estatística global não separa carretel, microaspersão e sulcos, isso ficou registrado.

---

## Fontes

[S1] IBGE. **Censo Agropecuário 2017: resultados definitivos**. Rio de Janeiro: IBGE, 2019. PDF com a distribuição da área irrigada por método (gráfico 9, p. 74 da publicação; p. 76 do PDF). Disponível em: https://www.ibge.gov.br/biblioteca/visualizacao/periodicos/3096/agro_2017_resultados_definitivos.pdf

[S2] IBGE. **SIDRA, Tabela 6859: número de estabelecimentos agropecuários com uso de irrigação e área irrigada, por método utilizado para irrigação**. Ano 2017. Totais do Brasil por método. Disponível em: https://sidra.ibge.gov.br/tabela/6859 (valores consultados também pela API: https://apisidra.ibge.gov.br/values/t/6859/n1/all/v/2373/p/2017/c829/46302/c12604/all/c12603/45927/c220/110085).

[S3] ANA. **Atlas Irrigação: uso da água na agricultura irrigada**. 2. ed. Brasília, DF: Agência Nacional de Águas e Saneamento Básico, 2021. Disponível em: https://biblioteca.ana.gov.br/sophia_web/Busca/Download?codigoArquivo=148256 (registro: https://metadados.snirh.gov.br/geonetwork/srv/api/records/1b19cbb4-10fa-4be4-96db-b3dcd8975db0; página: https://www.ana.gov.br/atlasirrigacao/).

[S4] ICID. **World Sprinkler and Micro Irrigated Area**. International Commission on Irrigation and Drainage, 2017. Planilha em PDF com 46 países; totais de área irrigada, aspersão e microirrigação. Disponível em: https://www.icid.org/sprinkler_micro_2017.pdf

[S5] FAO. **Irrigation Water Management: Irrigation Methods**. Training manual no. 5. Capítulo 5: Sprinkler Irrigation. Disponível em: https://www.fao.org/4/s8684e/s8684e06.htm

[S6] FAO. **Irrigation Water Management: Irrigation Methods**. Training manual no. 5. Capítulo 6: Drip Irrigation. Disponível em: https://www.fao.org/4/s8684e/s8684e07.htm

[S7] FAO. **Irrigation Water Management: Irrigation Methods**. Training manual no. 5. Capítulo 7: Choosing an Irrigation Method. Disponível em: https://www.fao.org/4/s8684e/s8684e08.htm

[S8] FAO. **Irrigation efficiencies**. Annex I do manual de manejo da irrigação. Tabela 8: eficiência indicativa de aplicação em campo. Disponível em: https://www.fao.org/4/T7202E/t7202e08.htm

[S9] Marouelli, W. A.; Silva, H. R. da; Silva, W. L. de C. e. **Irrigação por aspersão em hortaliças: qualidade da água, aspectos do sistema e método prático de manejo**. 4. ed. Brasília, DF: Embrapa Hortaliças, 2017. 200 p. Disponível em: https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1069565/1/Irrigacao-por-aspersao-em-hortalicas-ed-04-2017-web.pdf

[S10] Andrade, C. L. T. de; Brito, R. A. L. **Irrigação: métodos de irrigação**. Embrapa Milho e Sorgo, Sistema de Produção 1. Disponível em: https://ainfo.cnptia.embrapa.br/digital/bitstream/item/27342/1/Irrigacao-Metodos.pdf

[S11] Embrapa. **Irrigação por pivô central**. Documento técnico, ago. 1983. Disponível em: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/92443/1/Irrigacaoporpivocentral.pdf

[S12] Toledo, C. E.; Albuquerque, P. E. P. de; Souza, C. M. P. **Eficiência da aplicação da água por pivô central em diferentes regiões de Minas Gerais**. Irriga, Botucatu, v. 22, n. 4, p. 821-831, out.-dez. 2017. DOI: 10.15809/irriga.2017v22n4p821-831. Disponível em: https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1106567/1/Eficienciaaplicacao.pdf

[S13] Pereira, A. S. **Sistemas de irrigação autopropelidos: principais problemas em projetos e assistência técnica**. In: Anais do 2º Congresso Brasileiro de Assistência Técnica e Extensão Rural, 2005. Disponível em: https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1020842/1/2005AA055.pdf

[S14] Carloto, C. F. M. **Irrigação por autopropelido**. Universidade Federal da Fronteira Sul (UFFS), curso de Agronomia. Slides de aula. Disponível em: https://sigarq.uffs.edu.br/arquivos/2023039197ed3f24543834d9c6a9cf4a8/Aula__Irrigao_por_autopropelido.pdf

[S15] BAUER do Brasil. **Catálogo Carretel Rainstar**. São João da Boa Vista, SP. Catálogo técnico com modelos T-32, E-21 e E-51, vazão, largura de faixa, mangueira e bocal. Disponível em: https://www.bauer-br.com/wp-content/uploads/sites/8/CATALOGO-CARRETEL-1.pdf (página do produto: https://www.bauer-br.com/pt/product/irrigacao/carretel-rainstar/).

[S16] Soares, J. M.; Santos, T. N. C. **Irrigação**. Embrapa (sem data indicada no PDF). Disponível em: https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/897006/1/Irrigacao.pdf

[S17] Marques, P. A. A. **Irrigação localizada**. ESALQ/USP, disciplina LEB 1571. Slides de aula com projeto de microaspersão, filtros e comparação gotejamento × microaspersão. Disponível em: https://www.esalq.usp.br/departamentos/leb/disciplinas/Patricia/LEB_1571/Irrigacao_localizada.pdf

[S18] Netafim. **Micro Sprinklers, Micro Emitters, Sprinklers: Product Catalog**. 2017, v. 2. Catálogo técnico com vazões, faixa de pressão e diâmetro molhado da linha SuperNet LR/LRD. Disponível em: https://www.netafim.com.br/globalassets/products/sprinklers/sep2017-kc--sprinklers-catalog.pdf

[S19] Netafim. **Dripperlines, Drippers & Other Emitters: Product Catalog**. 2017, v. 2. Catálogo técnico com vazões, faixa de pressão e malhagem recomendada dos gotejadores. Disponível em: https://www.netafim.com.br/globalassets/products/drippers-and-dripperlines/dripnet-pc/170702-drippers-cataloge-2017-v2-1.pdf

[S20] Fipps, G. **Center Pivot Irrigation Workbook**. Texas A&M AgriLife Extension Service, 2022. AGEN-PU-209. Disponível em: https://gfipps.tamu.edu/files/2023/09/center-pivot-irrigation-workbook.pdf
