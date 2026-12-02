# Plano ChromoLanguage — notebook de conversas e podcasts

**Status:** plano de produto; nenhuma funcionalidade descrita aqui está implementada por este documento.

## Visão

Criar um notebook próprio para aprender idiomas com podcasts personalizados, conversas e legendas. A ChromoLanguage será a camada visual e de análise que conecta o conteúdo ao vocabulário do aprendiz: as mesmas palavras e categorias aparecem com cores consistentes no quadro, no chat e nas legendas.

O produto pode ser construído sobre um projeto open source adequado ou desenvolvido gradualmente. O NotebookLM serve como referência de experiência, não como dependência presumida: antes de planejar integração direta, verificar se há uma API oficial compatível. Não copiar código ou recursos proprietários; avaliar licença, manutenção e capacidade de extensão de qualquer base open source.

## Experiência principal

1. A pessoa cria um notebook e adiciona fontes próprias ou acessíveis: transcrição, arquivo de legenda, áudio/vídeo ou uma fonte externa permitida.
2. O notebook organiza o conteúdo e produz uma conversa ou podcast personalizado, fundamentado nessas fontes.
3. O player mostra a legenda sincronizada. Palavras do pacote aparecem com as cores ChromoLanguage e se relacionam com o quadro visual.
4. A pessoa pode pausar, repetir trechos, consultar palavras e conversar com a IA sobre o mesmo conteúdo.
5. O sistema usa o histórico de aprendizagem para escolher revisões e sugerir vocabulário novo, sem alterar o pacote automaticamente.

## Componentes previstos

### 1. Notebook de fontes e podcasts

- Organizar fontes, transcrições, personagens/locutores e episódios por notebook.
- Gerar ou selecionar conversas e podcasts personalizados a partir das fontes disponíveis.
- Guardar a relação entre cada trecho gerado e suas fontes, para que o conteúdo possa ser conferido.
- Importar legendas ou transcrições somente quando o usuário tiver acesso e o uso for permitido.

### 2. API ChromoLanguage — primeiro marco técnico

Receber texto ou transcrição, idioma, contexto do tópico, identificação opcional de locutor e preferências do aprendiz. Devolver dados estruturados para a interface, incluindo:

- trechos e palavras alinhados às marcas de tempo, quando existirem;
- correspondência com termos, formas aprovadas e categorias do vocabulário;
- identificadores estáveis para manter a relação com os números do quadro;
- cores semânticas compartilhadas pelo quadro, chat e legendas;
- sinais de recorrência, cada um com sua fonte, janela de análise e contagem;
- candidatos fora do vocabulário para revisão, sem inclusão automática.

A API deve distinguir transcrição original, texto gerado e texto escrito pelo aprendiz. Cada tipo de evidência responde a perguntas diferentes e não deve ser misturado em um único ranking.

### 3. Quadro visual e legendas

- Preservar a associação estável entre palavra e posição/número no quadro.
- Destacar a palavra no quadro conforme ela aparece na legenda ou no chat.
- Permitir ocultar traduções e, opcionalmente, palavras nativas, mantendo pistas espaciais.
- Sincronizar destaque com o áudio/vídeo e permitir repetição de um trecho.
- Exibir claramente termos desconhecidos ou formas não reconhecidas, em vez de sugerir correspondência incorreta.

### 4. Chat do notebook

- Conversar normalmente sobre as fontes e o tópico do episódio.
- Usar as palavras em prática de forma recorrente, sem forçar repetições artificiais.
- Apoiar respostas livres do aprendiz, explicar expressões no contexto e oferecer ajuda gradualmente menor.
- Marcar termos aprendidos, termos de apoio e vocabulário novo de forma distinta.

## Sinais de recorrência e aprendizagem

Manter dimensões separadas e documentadas:

1. **Recorrência geral:** frequência em corpus identificado, com versão, domínio e método de contagem.
2. **Recorrência no tópico:** frequência em fontes daquele tema, normalizada pelo tamanho e tipo da amostra.
3. **Vocabulário do locutor/personagem:** padrões observados em fontes atribuídas àquele locutor; não inferir um perfil a partir de uma fala isolada.
4. **Histórico do aprendiz:** palavras e expressões que a pessoa encontrou, selecionou, compreendeu, recuperou ou usou em conversas.
5. **Aprendizagem:** reconhecimento, lembrança sem tradução, compreensão em áudio e uso espontâneo, medidos separadamente.

Repetição dentro de um podcast é exposição, não prova de aprendizagem. Recorrência em material criado para exercitar palavras não é evidência de frequência natural no idioma.

## Ciclo de revisão do vocabulário

`evidência → sugestão → revisão linguística/editorial → aprovação → atualização versionada`

O sistema pode sinalizar palavras ou frases para **manter, testar, substituir ou investigar**, explicando por quê e mostrando de onde veio o sinal. Não deve excluir nem adicionar termos automaticamente. Antes de aprovar conteúdo, verificar:

- naturalidade e significado com fonte confiável ou falante competente;
- utilidade em mais de um contexto;
- recorrência em corpus real, quando a alegação for sobre frequência geral;
- se o termo permite ao aprendiz cumprir uma intenção comunicativa;
- impacto nos números e posições já usados pelo quadro.

## Etapas propostas

### Etapa 0 — Viabilidade e critérios

- Definir o que significa uma conversa básica bem-sucedida e como avaliá-la.
- Comparar projetos open source de notebook/podcast, licenças, manutenção e integrações.
- Verificar formatos de entrada, disponibilidade de fontes e limites de direitos de uso.
- Definir privacidade, consentimento, retenção e exclusão do histórico do aprendiz.

### Etapa 1 — Contrato da API ChromoLanguage

- Definir esquema versionado de entrada e saída, identificadores, categorias e tokens de cor.
- Criar exemplos de legendas com timestamps, formas reconhecidas e termos desconhecidos.
- Separar frequência geral, dados do episódio, locutor e histórico pessoal.
- Criar testes para alinhamento, tokenização, cobertura e proveniência dos sinais.

### Etapa 2 — Protótipo do notebook e player

- Escolher uma base própria ou open source após a avaliação da Etapa 0.
- Importar uma transcrição ou legenda de teste.
- Mostrar player, legenda sincronizada e quadro ChromoLanguage.
- Testar consulta de palavra, repetição do trecho e ocultação de traduções.

### Etapa 3 — Conversa e podcast personalizado

- Adicionar chat fundamentado nas fontes do notebook.
- Produzir episódios ou diálogos personalizados com revisão de qualidade.
- Reutilizar o mesmo perfil de vocabulário no chat, no áudio e nas legendas.

### Etapa 4 — Adaptação e validação

- Ajustar a revisão com base em recuperação do aprendiz em sessões diferentes.
- Comparar a experiência com uma linha de base simples de repetição e legenda.
- Revisar naturalidade com falantes competentes e medir tarefas comunicativas práticas.
- Expandir para novos idiomas somente após documentar o processo e suas limitações.

## Critérios para avaliar o resultado

- **Precisão linguística:** revisão de naturalidade, significado, pronúncia e contexto.
- **Alinhamento multimodal:** se o destaque da palavra coincide com legenda e áudio.
- **Cobertura funcional:** se o vocabulário permite cumprir as tarefas comunicativas definidas.
- **Aprendizagem:** se o usuário reconhece e recupera palavras em novo contexto, não apenas após repetição imediata.
- **Transparência:** cada recomendação mostra fonte, contagem, contexto e incerteza.
- **Privacidade:** histórico pessoal é opcional, protegido e excluível.

“200× melhor” é uma ambição, não um resultado estabelecido. Qualquer comparação de eficácia precisa de uma métrica definida, linha de base e avaliação com aprendizes; simulações ou contagem de palavras, sozinhas, não demonstram esse ganho.

## Fora do escopo deste plano

Este documento registra direção e etapas. Não escolhe ainda um repositório open source, não declara que existe uma API do NotebookLM adequada e não implementa API, geração de podcast, integração com YouTube ou alterações no vocabulário.
