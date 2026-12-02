# Metodologia e catálogo do vocabulário

## Objetivo

Ensinar indonésio conversacional em etapas. A pessoa pratica com um conjunto pequeno e reutilizável de palavras, combina palavras para expressar ideias e só recebe vocabulário novo quando o anterior começa a ficar familiar.

## Meta realista: máximo alcance com poucas palavras

Não existe um número universal de palavras que garanta fluência. A fluência também depende de entender a fala, recuperar palavras sem demora, pronunciar, combinar expressões e lidar com momentos em que falta vocabulário.

O objetivo inicial do PalavraFlow é mais específico: **conseguir manter conversas simples do cotidiano com o menor conjunto possível de palavras de alto reaproveitamento**. Para isso, ensinar primeiro palavras que permitem formar muitas mensagens diferentes e também expressões para pedir ajuda, esclarecer e continuar a conversa quando a pessoa não sabe uma palavra. Isso desenvolve autonomia comunicativa, não fluência completa.

Separar dois conjuntos:

- **Pacote do curso:** os 200 termos disponíveis no quadro.
- **Pacote ativo:** o subconjunto que a pessoa está praticando agora e que a IA deve usar na conversa.

Como primeiro piloto, usar 50 palavras ativas, mostrando 25 ou 50 no quadro conforme a preferência. O restante continua disponível para consulta, mas não deve entrar automaticamente na conversa da IA antes de ser introduzido. Essa separação é uma proposta pedagógica; a aplicação atual ainda não limita a IA a um pacote ativo.

## Frequência não é, sozinha, importância

A Lei de Zipf descreve uma tendência: poucas palavras aparecem muitas vezes e muitas palavras aparecem pouco. Ela não fornece, por si só, uma lista universal das palavras que alguém deve aprender primeiro.

Para estimar recorrência, precisamos de um corpus representativo de indonésio atual e conversacional. Cada ranking deve registrar a fonte, o tipo de texto, a data e o método de contagem. Frequência pode variar entre conversas, notícias, redes sociais e legendas.

Também é necessário agrupar formas relacionadas. Por exemplo, verbos indonésios podem aparecer com prefixos e sufixos; contar cada forma como uma palavra totalmente independente distorce a frequência e pode fazer a IA usar uma forma que o pacote não reconhece. O catálogo futuro deve registrar o lema e as formas comuns, com revisão linguística.

## Como priorizar

Manter separados três critérios, sem chamar uma escolha pedagógica de ranking estatístico:

1. **Recorrência:** frequência medida no corpus escolhido, incluindo fonte e contexto.
2. **Utilidade conversacional:** quanto a palavra ajuda a fazer perguntas, responder, pedir, negar, falar de necessidades ou formar frases variadas.
3. **Relevância pessoal:** temas e situações que a própria pessoa quer conseguir conversar.

Começar pelas palavras que combinam alta recorrência com alta utilidade; incluir palavras pessoais conforme o objetivo do aprendiz. Não excluir uma palavra importante só porque um corpus escrito a classificou abaixo de uma palavra comum em notícias.

Para cada corpus, calcular a cobertura acumulada do conjunto escolhido: quantos tokens do corpus são cobertos pelas palavras e formas conhecidas. Isso ajuda a procurar o menor conjunto que cobre muitas conversas **daquele domínio**. Cobertura de corpus não é porcentagem de fluência nem garante que a pessoa conseguirá compreender qualquer conversa.

Antes de haver corpus e contagem verificáveis, ordenar por utilidade para praticar é válido, mas chamar esse arranjo de “mais frequentes” não é.

## Catálogo do pacote atual

`vocabulary.json` é a fonte oficial dos termos e traduções. Hoje, a ordem do arquivo define os números mostrados no quadro em `app.js`; portanto, reorganizar a lista altera os números usados pela memória espacial. Os intervalos abaixo descrevem o pacote atual, não uma classificação de frequência.

| Números atuais | Grupo gramatical | Exemplos | Uso no aprendizado |
| --- | --- | --- | --- |
| 001–025 | Referências, perguntas e saudação | `saya`, `kamu`, `kita`, `ini`, `apa`, `siapa`, `halo` | Falar de pessoas, fazer perguntas e iniciar uma interação |
| 026–075 | Verbos e ações | `makan`, `pergi`, `mau`, `bisa`, `mengerti` | Dizer o que a pessoa faz, quer ou consegue fazer |
| 076–125 | Pessoas, lugares, objetos, tempo e comida | `orang`, `rumah`, `waktu`, `air`, `nasi` | Dar assunto concreto às frases |
| 126–150 | Adjetivos e estados | `baik`, `besar`, `senang`, `lapar` | Descrever coisas e necessidades |
| 151–175 e 006 (`halo`) | Conectores, localização e negação | `di`, `dengan`, `dan`, `karena`, `tidak`, `bukan`, `halo` | Ligar ideias, localizar, negar e iniciar uma interação |
| 176–200 | Números, quantidade e tempo | `satu`, `dua`, `banyak`, `sekarang`, `besok` | Quantificar e situar acontecimentos |

O primeiro bloco contém 24 pronomes e a saudação `halo`, classificada como conector; por isso, `halo` também aparece no grupo gramatical de conectores. As categorias gramaticais existentes são uma organização inicial. Algumas palavras têm mais de uma função ou tradução conforme o contexto; isso deve ser explicado com exemplos curtos, não resolvido apenas pelo rótulo da categoria.

## Etapas de prática sugeridas

### Etapa 1 — Núcleo piloto de 50 palavras

Esta é uma seleção inicial do pacote existente, equilibrada para perguntas, respostas, necessidades, ações e frases simples. **Não está ordenada por frequência medida**:

| Função | Palavras do pacote atual |
| --- | --- |
| Pessoas e referência | `saya`, `kamu`, `Anda`, `dia`, `kita`, `ini`, `itu` |
| Perguntas | `apa`, `siapa`, `mana`, `bagaimana`, `berapa`, `kapan` |
| Interação e negação | `halo`, `ya`, `tidak`, `bukan`, `tolong` |
| Ações e intenção | `mau`, `bisa`, `ada`, `suka`, `mengerti`, `makan`, `minum`, `pergi`, `datang` |
| Relações entre ideias e lugares | `di`, `ke`, `dari`, `dengan`, `dan`, `tapi`, `karena`, `kalau`, `untuk` |
| Tempo | `sekarang`, `nanti`, `sudah`, `belum` |
| Pessoas e necessidades concretas | `orang`, `teman`, `rumah`, `air`, `nasi`, `nama`, `waktu`, `hari` |
| Descrição | `baik`, `lapar` |

O pacote deve incluir também expressões de sobrevivência conversacional que ainda não estão cadastradas, como agradecer, pedir desculpas, dizer que não entendeu e pedir repetição ou fala mais lenta. Validar essas expressões com uma fonte confiável de indonésio antes de adicioná-las. Ensinar algumas como blocos prontos, sem exigir que o iniciante saiba explicar cada parte gramatical.

Usar frases curtas e combinações novas com as mesmas palavras. Por exemplo, a pessoa escolhe palavras-chave no quadro, vê uma frase possível, lê em voz alta e depois tenta recuperar o significado sem tradução. O foco inicial é conseguir comunicar uma ideia; a correção gramatical é introduzida gradualmente.

### Etapa 2 — Situações do dia a dia

Acrescentar grupos conforme a pessoa precisar conversar: rotina e horários, família e pessoas, comida, casa, deslocamento, compras, estudo e trabalho. Continuar reutilizando o núcleo em vez de substituir o pacote inteiro. Priorizar ações, lugares e objetos que permitam falar sobre experiências completas, não listas de substantivos sem contexto.

### Etapa 3 — Expansão pessoal

Adicionar vocabulário ligado aos assuntos que a pessoa escolhe. Palavras raras podem ser prioritárias para ela, mesmo que não sejam frequentes no corpus geral.

## Teste piloto com conversas simuladas

Os diálogos de [conversation-simulations.id.json](./tests/conversation-simulations.id.json) foram escritos para cobrir 13 intenções: apresentação, necessidades, planos, localização, trabalho, compras, ajuda, família, lazer, rotina, transporte, quantidades e sentimentos. O script [test-conversation-simulations.mjs](./scripts/test-conversation-simulations.mjs) compara cada palavra dos diálogos com o núcleo de 50 e com o pacote de 200.

Resultado do piloto, por ocorrência de palavra:

| Intenção | Cobertura pelo núcleo de 50 |
| --- | ---: |
| Apresentação | 100% |
| Comida e necessidades | 100% |
| Planos e horário | 100% |
| Localização | 92,9% |
| Trabalho e estudo | 66,7% |
| Compras e dinheiro | 35,7% |
| Compreensão e ajuda | 86,7% |
| Família e casa | 50% |
| Lazer | 66,7% |
| Rotina diária | 43,8% |
| Transporte | 82,4% |
| Quantidade e escolha | 31,6% |
| Sentimentos e descanso | 62,5% |
| **Total desta amostra** | **69,7% (136 de 195 ocorrências)** |

Todas as palavras dos 13 diálogos estão no pacote atual de 200; isso confirma cobertura lexical desses exemplos, não sua naturalidade. O núcleo cobre por completo as primeiras conversas de apresentação, comida e planos, mas temas como compras, quantidades e rotina dependem de palavras da próxima etapa. Não devemos trocar palavras do núcleo apenas para maximizar esta amostra pequena.

O teste também destacou duas lacunas importantes para a autonomia na conversa: pedir repetição ou fala mais lenta, e agradecer ou pedir desculpas. Essas expressões devem ser adicionadas como blocos conversacionais depois de revisão por falante competente. Os diálogos são simulações pedagógicas, não falas observadas; portanto, **não servem para calcular frequências**. A naturalidade e a gramática ainda precisam de revisão por falante de indonésio.

O relatório também emite sinais provisórios: `+` para termos do núcleo usados em duas ou mais intenções, `−` para baixa presença **neste conjunto de cenários** (zero ou uma intenção) e `+ candidato` para termos externos recorrentes em duas ou mais intenções. O sinal `−` não significa “apagar”: com apenas 13 conversas escritas, significa “testar em mais situações”. O script não toma a decisão final nem calcula memorização.

Para repetir a medição:

```powershell
node .\scripts\test-conversation-simulations.mjs
```

### Exercício de cobertura do pacote de 200

O arquivo [conversation-simulations.id.package-200.json](./tests/conversation-simulations.id.package-200.json) contém diálogos didáticos criados para exercitar cada termo do pacote atual em diferentes intenções. A medição mais recente encontrou os 200 termos ao menos uma vez (200/200), em 614 ocorrências; 289 ocorrências (47,1%) pertencem ao núcleo de 50. A cobertura integral é um teste de presença lexical, não significa que todas as conversas naturais possam ser mantidas com essas palavras, nem que a lista seja frequente ou suficiente para fluência.

A coleção também mantém duas lacunas comunicativas conhecidas: pedir repetição ou fala mais lenta, e agradecer ou pedir desculpas. A revisão por falante competente está pendente. Até essa revisão, frases artificiais ou simplificadas podem estar presentes para exercitar o vocabulário; os resultados não devem ser usados como evidência de frequência ou naturalidade.

Para repetir a medição da coleção completa:

```powershell
node .\scripts\test-conversation-simulations.mjs .\tests\conversation-simulations.id.package-200.json
```

## Reaplicar o método a outros idiomas

Manter os mesmos objetivos comunicativos para comparar pacotes, mas escrever ou validar cada conversa no idioma-alvo com falantes competentes. Não traduzir mecanicamente palavra por palavra. Para cada idioma:

1. Criar uma lista de conversas curtas para intenções equivalentes: apresentação, necessidades, planos, localização, rotina, compras e reparo da conversa.
2. Registrar variante regional, autoria/revisão, data e se o material é simulado ou observado.
3. Definir tokenização, lemas, flexões e expressões fixas daquele idioma. Uma forma flexionada não deve ser marcada como desconhecida se estiver aprovada no vocabulário ativo.
4. Medir cobertura por intenção e também no conjunto total; listar palavras necessárias fora do núcleo.
5. Pedir revisão humana de naturalidade, significado e gramática. Cobertura lexical automática não confirma que a frase funciona.
6. Manter resultados de simulação separados de frequências calculadas em corpora reais.

## Análise de texto enviado pelo aprendiz

O botão **Analisar texto** é outra fonte de evidência, separada das simulações feitas pela equipe:

- **Sem IA (padrão):** tokeniza no navegador, conta ocorrências do vocabulário cadastrado e calcula a cobertura daquela amostra. Termos fora do pacote aparecem como candidatos ordenados pela contagem.
- **Com IA (opcional):** depois de consentimento explícito, envia o texto à Workers AI para sugerir tradução contextual, classe gramatical e relevância naquele texto. O resultado não comprova frequência geral, naturalidade, prioridade para todos os aprendizes nem facilidade de memorização.

Sinalizar com `+` as palavras atuais encontradas e com `?` os termos externos que merecem revisão. No modo local, um candidato repetido recebe `+` para revisão de inclusão; ocorrência única recebe `?`. Com IA, alta relevância no texto gera `+ avaliar inclusão`, baixa relevância gera `− baixa prioridade aqui` e casos incertos geram `?`. Esses sinais descrevem apenas a amostra, não frequência geral. Uma palavra atual ausente recebe `0× nesta amostra`, não um sinal de exclusão definitiva. Texto único pode ser estreito, conter nomes, erros ou formas flexionadas. Comparar várias amostras de domínios diferentes antes de propor substituições.

Para decidir **quem entra no núcleo**, cruzar:

1. presença em várias intenções comunicativas e textos independentes;
2. frequência em corpus real, quando houver uma fonte documentada;
3. contribuição gramatical e capacidade de formar frases diferentes;
4. avaliação de falante competente sobre classe, lema, tradução e naturalidade;
5. dados do próprio aprendiz sobre reconhecimento, recuperação e uso em sessões separadas.

Uma palavra não é “fácil de lembrar” só por ser curta ou frequente. Sem dados do aprendiz, esse critério fica como **não medido**; não pedir à IA que o invente. Remover ou substituir só depois de comparar o termo com uma alternativa e confirmar que ele não tem função única no pacote. Toda proposta deve preservar os IDs estáveis do quadro até a substituição ser aprovada.

## Fluxo de uma rodada de aprendizagem

1. Apresentar poucas palavras novas dentro de uma situação ou intenção comunicativa.
2. Deixar a pessoa encontrá-las e selecioná-las no quadro; oferecer a frase assistida como apoio, não como única resposta correta.
3. Mostrar uma resposta curta da IA composta pelo pacote ativo e destacar no quadro as palavras usadas.
4. Pedir que a pessoa leia a frase em voz alta; a avaliação de pronúncia deve ser tratada como uma função separada, não presumida pelo texto.
5. Repetir a ideia com traduções ocultas e, depois, com menos apoio visual.
6. Voltar às palavras anteriores em conversas futuras e variar a situação para verificar recuperação, não apenas reconhecimento de uma frase decorada.
7. Só acrescentar palavras quando o conjunto atual já permitir conversas mais independentes.

## Quando apresentar palavras novas

Tratar cada palavra como um estado de aprendizado, não como algo aprendido só porque apareceu na tela:

- **Nova:** ainda não praticada.
- **Em prática:** reconhecida com ajuda ou tradução.
- **Em consolidação:** lembrada sem tradução em mais de uma sessão e usada em frases diferentes.
- **Revisão:** ainda exige esforço ou foi esquecida; reapresentar em conversas futuras.

Como ponto de partida experimental, apresentar cerca de cinco palavras novas por rodada e manter as anteriores misturadas. Uma palavra pode avançar para consolidação quando a pessoa a reconhece e recupera sem tradução em dias diferentes e consegue usá-la em uma combinação que não decorou. Se falhar, ela volta para revisão; não é necessário reiniciar o pacote.

Medir separadamente: reconhecer a palavra, lembrar seu significado, escolhê-la para expressar uma intenção e entendê-la quando aparece na fala da IA. Não marcar uma palavra como aprendida só porque apareceu muitas vezes ou foi selecionada com a tradução visível. Ajustar o ritmo com os resultados reais; cinco palavras e os critérios acima são pontos de partida, não limites científicos.

## Dados a registrar para um ranking verificável

Ao enriquecer o pacote, adicionar metadados sem perder os números já usados pelo aprendiz:

- identificador estável da palavra;
- lema e formas comuns;
- grupo gramatical e grupo de conversa;
- frequência e posição no ranking, quando medidas;
- nome, versão, gênero e data do corpus usado;
- utilidade didática e relevância pessoal, mantidas separadas da frequência;
- estado de aprendizado e histórico de revisões, com cuidado para não coletar dados pessoais desnecessários.

Antes de mudar a ordem ou ampliar a IA para formas flexionadas, preservar os identificadores existentes e atualizar a validação do Worker para reconhecer apenas lemas e formas aprovadas no pacote ativo.

## Próximos passos

1. Validar o pacote piloto de 50 palavras e adicionar expressões de reparo conversacional revisadas.
2. Escolher e documentar uma fonte de indonésio conversacional apropriada.
3. Obter ou calcular frequências e cobertura, normalizadas pelo corpus, e revisar lemas e formas com falantes ou fonte linguística confiável.
4. Comparar a frequência com a utilidade conversacional e definir os pacotes ativos seguintes.
5. Implementar identificadores estáveis, estados de aprendizagem e o limite da IA ao pacote ativo.

Até esses passos serem feitos, os 200 termos atuais devem ser tratados como um pacote piloto útil para testar a interface, não como as 200 palavras mais frequentes ou mais importantes do indonésio.
