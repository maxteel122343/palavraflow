# PalavraFlow — Indonésio básico

App de prática com 200 termos de indonésio, montagem assistida de frases, conversa com Workers AI e voz `id-ID` do navegador. O quadro começa com 50 palavras por página; escolha 25, 50, 100 ou 200. Também é possível ocultar traduções, ativar o modo de memória e selecionar palavras digitando seu número.

Consulte [Metodologia e catálogo do vocabulário](./METODOLOGIA_VOCABULARIO.md) para entender como priorizar palavras, organizar etapas de prática e evoluir para um ranking baseado em corpus.

Consulte também o [Plano ChromoLanguage — notebook de conversas e podcasts](./PLANO_CHROMOLANGUAGE_NOTEBOOK.md) para a visão do produto e as etapas propostas. É um plano; os componentes futuros ainda não estão implementados.

O teste piloto das conversas simuladas pode ser repetido com `node .\scripts\test-conversation-simulations.mjs`. Ele mede cobertura lexical do núcleo; não substitui revisão por falantes nem dados de conversas reais.

Os testes do endpoint de classificação podem ser executados com `node --test .\tests\worker-vocabulary-analysis.test.mjs`.

O botão **Analisar texto** compara localmente um texto em indonésio com o pacote atual, conta palavras encontradas e lista candidatas externas. A análise local não envia o texto. A classificação opcional por IA só é iniciada após autorização explícita e envia o texto à Workers AI da Cloudflare; os rótulos são sugestões contextuais, não um ranking geral nem uma medida de facilidade de memorização. O simulador não remove nem adiciona palavras automaticamente.

## Executar com Workers AI

1. Instale o Node.js e entre na conta Cloudflare:

   ```powershell
   npx wrangler login
   ```

2. Na pasta do projeto, inicie o Worker:

   ```powershell
   npx wrangler dev
   ```

3. Abra o endereço local mostrado pelo Wrangler.

O Worker usa `@cf/meta/llama-3.1-8b-instruct`, um modelo multilíngue, por meio do binding Workers AI. A chamada à IA acontece no Worker, não no navegador; nenhuma chave de API é incluída no código cliente. O Workers AI oferece uma alocação gratuita diária de 10.000 neurons. Isso não é uma quantidade fixa de tokens: o consumo depende do modelo e do tamanho das mensagens. No plano gratuito, novas operações podem falhar quando a cota diária acabar; no plano pago, o uso acima da cota pode ser cobrado. Confira os [preços e limites atuais](https://developers.cloudflare.com/workers-ai/platform/pricing/) da sua conta.

A fala usa a voz `id-ID` do navegador/sistema, quando instalada, sem custo de API. A disponibilidade e a qualidade variam conforme o dispositivo. O Cloudflare [Aura-1](https://developers.cloudflare.com/workers-ai/models/aura-1/) é cobrado por caracteres e a documentação consultada não confirma suporte a indonésio.

## Publicar

Depois de testar com `npx wrangler dev`, publique com:

```powershell
npx wrangler deploy
```

Antes de compartilhar publicamente, configure proteção contra abuso e limites de uso para os endpoints de IA.
