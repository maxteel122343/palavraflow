const EXPECTED_WORD_COUNT = 200;
const DEFAULT_PAGE_SIZE = 50;
const PART_LABELS = {
  noun: "Substantivo",
  verb: "Verbo",
  pronoun: "Pronome",
  adjective: "Adjetivo",
  connector: "Conector ou expressão",
  determiner: "Número ou advérbio"
};
const SAMPLE_PHRASE = "Halo! Saya mau makan nasi.";
const MAX_ANALYSIS_LENGTH = 12000;
const MAX_AI_CANDIDATES = 20;

const wordGrid = document.querySelector("#word-grid");
const searchInput = document.querySelector("#search-input");
const activeWordLabel = document.querySelector("#active-word-label");
const emptyState = document.querySelector("#empty-state");
const selectedWordsContainer = document.querySelector("#selected-words");
const builderHint = document.querySelector("#builder-hint");
const speakButton = document.querySelector("#speak-button");
const generateButton = document.querySelector("#send-button");
const chatPanel = document.querySelector("#chat-panel");
const chatToggle = document.querySelector("#chat-toggle");
const chatMessages = document.querySelector("#chat-messages");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatSendButton = document.querySelector("#chat-send");
const connectionStatus = document.querySelector("#connection-status");
const toast = document.querySelector("#toast");
const numberInput = document.querySelector("#number-input");
const pageSizeSelect = document.querySelector("#page-size");
const translationToggle = document.querySelector("#toggle-translation");
const memoryToggle = document.querySelector("#toggle-memory");
const analysisDialog = document.querySelector("#analysis-dialog");
const analysisText = document.querySelector("#analysis-text");
const analysisAiConsent = document.querySelector("#analysis-ai-consent");
const analysisAiButton = document.querySelector("#analyze-ai");
const analysisStatus = document.querySelector("#analysis-status");
const analysisResults = document.querySelector("#analysis-results");

let vocabulary = [];
let selectedWords = [];
let activeFilter = "all";
let currentPage = 0;
let pageSize = DEFAULT_PAGE_SIZE;
let memoryMode = false;
let cardByTerm = new Map();
let activeCard = null;
let toastTimeout = null;
let speechFallback = null;
let isBusy = false;
let isAnalyzerBusy = false;
let conversationHistory = [];

async function loadVocabulary() {
  const response = await fetch("./vocabulary.json");
  if (!response.ok) {
    throw new Error(`Não foi possível carregar o vocabulário (${response.status}).`);
  }

  const words = await response.json();
  const uniqueTerms = new Set(words.map((word) => word.term.toLocaleLowerCase("id-ID")));
  const invalidWord = words.find((word) => !word.term || !word.translation || !PART_LABELS[word.part]);

  if (words.length !== EXPECTED_WORD_COUNT || uniqueTerms.size !== EXPECTED_WORD_COUNT || invalidWord) {
    throw new Error("O pacote de vocabulário precisa conter 200 termos únicos e válidos.");
  }

  vocabulary = words.map((word, index) => ({ ...word, id: index + 1 }));
  renderWords();
  renderSelectedWords();
}

function getFilteredWords() {
  const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  return vocabulary.filter((word) => {
    const matchesFilter = activeFilter === "all" || word.part === activeFilter;
    const searchable = `${word.term} ${word.translation} ${PART_LABELS[word.part]}`.toLocaleLowerCase("pt-BR");
    return matchesFilter && searchable.includes(query);
  });
}

function getColumnCount() {
  if (pageSize === 25) return 5;
  if (pageSize === 200) return 20;
  return 10;
}

function renderWords() {
  const filteredWords = getFilteredWords();
  const pageCount = Math.max(1, Math.ceil(filteredWords.length / pageSize));
  currentPage = Math.min(currentPage, pageCount - 1);
  const firstIndex = currentPage * pageSize;
  const pageWords = filteredWords.slice(firstIndex, firstIndex + pageSize);
  const columns = getColumnCount();
  const rows = Math.max(1, Math.ceil(pageWords.length / columns));

  wordGrid.replaceChildren();
  cardByTerm = new Map();
  wordGrid.style.setProperty("--grid-columns", String(columns));
  wordGrid.style.setProperty("--grid-rows", String(rows));
  wordGrid.classList.toggle("is-filtered", activeFilter !== "all" || searchInput.value.trim().length > 0);
  wordGrid.classList.toggle("is-dense", pageSize >= 100);
  wordGrid.classList.toggle("hide-translations", !translationToggle.checked);
  wordGrid.classList.toggle("memory-mode", memoryMode);
  emptyState.hidden = filteredWords.length > 0;
  wordGrid.hidden = pageWords.length === 0;

  for (const word of pageWords) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `word-card ${word.part}`;
    card.dataset.term = word.term;
    card.dataset.id = String(word.id);
    card.setAttribute("aria-label", `${String(word.id).padStart(3, "0")}: ${word.term}, ${word.translation}. ${PART_LABELS[word.part]}`);
    card.title = memoryMode
      ? `Palavra ${String(word.id).padStart(3, "0")}`
      : `${word.term} — ${word.translation} · ${PART_LABELS[word.part]}`;

    const number = document.createElement("span");
    number.className = "word-number";
    number.textContent = String(word.id).padStart(3, "0");

    const term = document.createElement("span");
    term.className = "word-term";
    term.textContent = word.term;

    const translation = document.createElement("span");
    translation.className = "word-translation";
    translation.textContent = word.translation;

    card.append(number, term, translation);
    card.addEventListener("click", () => addWord(word));
    wordGrid.append(card);
    cardByTerm.set(word.term.toLocaleLowerCase("id-ID"), card);
  }

  const firstShown = filteredWords.length === 0 ? 0 : firstIndex + 1;
  const lastShown = firstIndex + pageWords.length;
  document.querySelector("#page-range").textContent =
    filteredWords.length === 0 ? "0 palavras" : `${firstShown}–${lastShown} de ${filteredWords.length}`;
  document.querySelector("#page-indicator").textContent = `Página ${currentPage + 1} de ${pageCount}`;
  document.querySelector("#previous-page").disabled = currentPage === 0;
  document.querySelector("#next-page").disabled = currentPage >= pageCount - 1;

  updateSelectedCardStyles();
}

function addWord(word) {
  if (selectedWords.length >= 12) {
    announce("Selecione até 12 palavras por frase para manter a prática simples.");
    return;
  }
  selectedWords.push(word);
  renderSelectedWords();
}

function removeWordAt(index) {
  selectedWords.splice(index, 1);
  renderSelectedWords();
}

function renderSelectedWords() {
  selectedWordsContainer.replaceChildren();
  const hasSelection = selectedWords.length > 0;
  speakButton.disabled = !hasSelection;
  generateButton.disabled = !hasSelection || isBusy;
  builderHint.textContent = hasSelection
    ? `${selectedWords.length} ${selectedWords.length === 1 ? "palavra-chave" : "palavras-chave"}`
    : "Toque, clique ou digite um número";

  if (!hasSelection) {
    const empty = document.createElement("span");
    empty.className = "builder-empty";
    empty.textContent = "Suas palavras-chave aparecerão aqui";
    selectedWordsContainer.append(empty);
  } else {
    selectedWords.forEach((word, index) => {
      const token = document.createElement("span");
      token.className = `selected-token ${word.part}`;
      token.append(document.createTextNode(word.term));
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.setAttribute("aria-label", `Remover ${word.term}`);
      removeButton.textContent = "×";
      removeButton.addEventListener("click", () => removeWordAt(index));
      token.append(removeButton);
      selectedWordsContainer.append(token);
    });
  }

  updateSelectedCardStyles();
}

function updateSelectedCardStyles() {
  for (const [term, card] of cardByTerm) {
    const selected = selectedWords.some((word) => word.term.toLocaleLowerCase("id-ID") === term);
    card.classList.toggle("is-selected", selected);
  }
}

function getSentence() {
  return selectedWords.map((word) => word.term).join(" ");
}

function openChat() {
  chatPanel.hidden = false;
  chatPanel.setAttribute("aria-hidden", "false");
  chatToggle.hidden = true;
  chatToggle.setAttribute("aria-expanded", "true");
}

function minimizeChat() {
  chatPanel.hidden = true;
  chatPanel.setAttribute("aria-hidden", "true");
  chatToggle.hidden = false;
  chatToggle.setAttribute("aria-expanded", "false");
}

function announce(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function setBusy(value) {
  isBusy = value;
  chatInput.disabled = value;
  chatSendButton.disabled = value;
  generateButton.disabled = value || selectedWords.length === 0;
  chatSendButton.textContent = value ? "..." : "Enviar";
}

function updateConnectionStatus(connected) {
  connectionStatus.textContent = connected ? "Workers AI conectado · cota diária" : "Workers AI · cota grátis diária";
  connectionStatus.classList.toggle("is-connected", connected);
}

async function callAI(path, payload) {
  let response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    throw new Error("Não foi possível acessar o Worker. Inicie com `npx wrangler dev` e conecte sua conta Cloudflare.");
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("A API não respondeu em JSON. Confirme que o app está rodando pelo Wrangler.");
  }

  if (!response.ok) {
    throw new Error(data.error || `A API retornou um erro (${response.status}).`);
  }
  if (typeof data.phrase !== "string" || typeof data.translation !== "string") {
    throw new Error("A resposta da IA veio em um formato inesperado. Tente novamente.");
  }
  updateConnectionStatus(true);
  return data;
}

function tokenizeIndonesianText(text) {
  return (text.match(/\p{L}+(?:[-'’]\p{L}+)*/gu) || [])
    .map((token) => token.toLocaleLowerCase("id-ID"))
    .filter((token) => token.length > 1);
}

function analyzeTextLocally(text) {
  const tokens = tokenizeIndonesianText(text);
  if (tokens.length === 0) {
    throw new Error("Não encontrei palavras no texto. Cole uma conversa em indonésio.");
  }

  const vocabularyByTerm = new Map(
    vocabulary.map((word) => [word.term.toLocaleLowerCase("id-ID"), word])
  );
  const knownCounts = new Map();
  const candidateCounts = new Map();

  for (const token of tokens) {
    const word = vocabularyByTerm.get(token);
    const counts = word ? knownCounts : candidateCounts;
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  const knownWords = [...knownCounts.entries()]
    .map(([term, count]) => ({ word: vocabularyByTerm.get(term), count }))
    .sort((left, right) => right.count - left.count || left.word.term.localeCompare(right.word.term, "id"));
  const candidates = [...candidateCounts.entries()]
    .map(([term, count]) => ({ term, count }))
    .sort((left, right) => right.count - left.count || left.term.localeCompare(right.term, "id"));
  const knownOccurrences = [...knownCounts.values()].reduce((sum, count) => sum + count, 0);

  return {
    totalTokens: tokens.length,
    knownOccurrences,
    coverage: Math.round((knownOccurrences / tokens.length) * 100),
    knownWords,
    candidates,
    unseenVocabularyCount: vocabulary.length - knownWords.length
  };
}

function appendAnalysisRow(list, primary, secondary, signal, className = "", signalClass = "") {
  const item = document.createElement("li");
  item.className = "analysis-item";
  const main = document.createElement("div");
  main.className = "analysis-item-main";
  const term = document.createElement("strong");
  term.className = `analysis-term ${className}`.trim();
  term.textContent = primary;
  const detail = document.createElement("span");
  detail.textContent = secondary;
  main.append(term, detail);
  const badge = document.createElement("span");
  badge.className = `analysis-item-signal ${signalClass}`.trim();
  badge.textContent = signal;
  item.append(main, badge);
  list.append(item);
}

function renderTextAnalysis(result, classifications = []) {
  const knownList = document.querySelector("#analysis-known-list");
  const candidateList = document.querySelector("#analysis-candidate-list");
  const absentList = document.querySelector("#analysis-absent-list");
  const candidateTerms = new Set(result.candidates.map(({ term }) => term.toLocaleLowerCase("id-ID")));
  const validParts = new Set([...Object.keys(PART_LABELS), "other"]);
  const validPriorities = new Set(["high", "medium", "low", "uncertain"]);
  const invalidClassification = classifications.find((item) =>
    !item ||
    typeof item.term !== "string" ||
    !candidateTerms.has(item.term.toLocaleLowerCase("id-ID")) ||
    typeof item.translation !== "string" ||
    !validParts.has(item.part) ||
    !validPriorities.has(item.importance) ||
    typeof item.reason !== "string"
  );
  if (invalidClassification) {
    throw new Error("A IA retornou uma classificação incompleta ou inválida.");
  }
  const classificationsByTerm = new Map(
    classifications.map((item) => [item.term.toLocaleLowerCase("id-ID"), item])
  );
  const importanceLabels = {
    high: "alta",
    medium: "média",
    low: "baixa",
    uncertain: "incerta"
  };

  document.querySelector("#analysis-summary").textContent =
    `${result.coverage}% das ocorrências do texto pertencem ao pacote atual ` +
    `(${result.knownOccurrences} de ${result.totalTokens} palavras).`;
  document.querySelector("#analysis-not-seen").textContent =
    `${result.unseenVocabularyCount} palavras do pacote não apareceram nesta amostra; ` +
    "isso não é motivo suficiente para removê-las.";
  absentList.replaceChildren();
  const foundTerms = new Set(result.knownWords.map(({ word }) => word.term.toLocaleLowerCase("id-ID")));
  for (const word of vocabulary.filter((item) => !foundTerms.has(item.term.toLocaleLowerCase("id-ID")))) {
    const item = document.createElement("li");
    const term = document.createElement("strong");
    term.textContent = word.term;
    const meaning = document.createElement("span");
    meaning.textContent = `${word.translation} · 0× nesta amostra; não excluir automaticamente`;
    item.append(term, meaning);
    absentList.append(item);
  }

  knownList.replaceChildren();
  const visibleKnown = result.knownWords.slice(0, 20);
  for (const { word, count } of visibleKnown) {
    appendAnalysisRow(
      knownList,
      word.term,
      `${word.translation} · ${PART_LABELS[word.part]}`,
      `+ ${count}×`,
      word.part,
      "is-positive"
    );
  }
  if (result.knownWords.length > visibleKnown.length) {
    appendAnalysisRow(
      knownList,
      `+${result.knownWords.length - visibleKnown.length} outras`,
      "Encontradas no pacote",
      "Ver pacote"
    );
  }
  if (result.knownWords.length === 0) {
    const empty = document.createElement("li");
    empty.className = "analysis-empty";
    empty.textContent = "Nenhuma palavra do pacote apareceu neste texto.";
    knownList.append(empty);
  }

  candidateList.replaceChildren();
  const visibleCandidates = result.candidates.slice(0, 20);
  for (const candidate of visibleCandidates) {
    const classification = classificationsByTerm.get(candidate.term.toLocaleLowerCase("id-ID"));
    const details = classification
      ? `${classification.translation} · ${PART_LABELS[classification.part] || "Outra classe"} · ` +
        `relevância ${importanceLabels[classification.importance]} neste texto · ${classification.reason}`
      : "Fora do pacote · classe ainda não verificada";
    const signal = classification
      ? {
        high: ["+ avaliar inclusão", "is-positive"],
        medium: ["? revisar contexto", "is-neutral"],
        low: ["− baixa prioridade aqui", "is-negative"],
        uncertain: ["? validar forma", "is-neutral"]
        }[classification.importance]
      : candidate.count > 1
      ? ["+ repetida no texto", "is-positive"]
      : ["? ocorrência única", "is-neutral"];
    appendAnalysisRow(
      candidateList,
      candidate.term,
      details,
      `${candidate.count}× · ${signal[0]}`,
      "",
      signal[1]
    );
  }
  if (result.candidates.length > visibleCandidates.length) {
    appendAnalysisRow(
      candidateList,
      `+${result.candidates.length - visibleCandidates.length} outras`,
      "Termos fora do pacote",
      "Revisar"
    );
  }
  if (result.candidates.length === 0) {
    const empty = document.createElement("li");
    empty.className = "analysis-empty";
    empty.textContent = "Nenhum termo fora do pacote foi encontrado.";
    candidateList.append(empty);
  }

  analysisResults.hidden = false;
}

function updateAnalyzerControls() {
  const hasText = analysisText.value.trim().length > 0;
  document.querySelector("#analysis-char-count").textContent =
    `${analysisText.value.length.toLocaleString("pt-BR")} / ${MAX_ANALYSIS_LENGTH.toLocaleString("pt-BR")}`;
  analysisAiButton.disabled = !hasText || !analysisAiConsent.checked || isAnalyzerBusy;
}

function analyzePastedText() {
  const text = analysisText.value.trim();
  if (!text) {
    throw new Error("Cole um texto em indonésio para começar.");
  }
  if (text.length > MAX_ANALYSIS_LENGTH) {
    throw new Error(`O texto deve ter no máximo ${MAX_ANALYSIS_LENGTH.toLocaleString("pt-BR")} caracteres.`);
  }

  const result = analyzeTextLocally(text);
  renderTextAnalysis(result);
  return { text, result };
}

async function classifyTextCandidatesWithAI() {
  analysisStatus.textContent = "";
  if (!analysisAiConsent.checked) {
    analysisStatus.textContent = "Marque a autorização para enviar o texto à Workers AI.";
    return;
  }

  let text;
  let result;
  try {
    ({ text, result } = analyzePastedText());
  } catch (error) {
    analysisStatus.textContent = error.message;
    return;
  }
  if (result.candidates.length === 0) {
    analysisStatus.textContent = "Não há termos fora do pacote para classificar.";
    return;
  }

  isAnalyzerBusy = true;
  updateAnalyzerControls();
  analysisStatus.textContent = "Enviando o texto autorizado para classificação...";
  try {
    const response = await fetch("/api/analyze-vocabulary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        candidates: result.candidates.slice(0, MAX_AI_CANDIDATES).map(({ term, count }) => ({ term, count }))
      })
    });
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error("A API não respondeu em JSON. Confirme se o app está rodando pelo Wrangler.");
    }
    if (!response.ok) {
      throw new Error(data.error || `A API retornou um erro (${response.status}).`);
    }
    if (!Array.isArray(data.items)) {
      throw new Error("A classificação da IA veio em um formato inesperado.");
    }

    renderTextAnalysis(result, data.items);
    updateConnectionStatus(true);
    analysisStatus.textContent =
      "Classificação estimada por IA. Confira traduções e classes antes de alterar o pacote.";
  } catch (error) {
    analysisStatus.textContent = error.message || "Não foi possível classificar os termos com IA.";
  } finally {
    isAnalyzerBusy = false;
    updateAnalyzerControls();
  }
}

function appendMessage(role, phrase, translation = "", includeAudio = false) {
  const message = document.createElement("div");
  message.className = `message ${role === "user" ? "user-message" : "assistant-message"}`;
  const text = document.createElement("p");
  text.textContent = phrase;
  message.append(text);

  if (translation) {
    const translated = document.createElement("span");
    translated.textContent = translation;
    message.append(translated);
  }

  if (includeAudio && role === "assistant") {
    const play = document.createElement("button");
    play.type = "button";
    play.className = "text-button";
    play.textContent = "▶ Ouvir e acompanhar no quadro";
    play.addEventListener("click", () => speak(phrase));
    message.append(play);
  }

  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
}

function addPendingMessage() {
  const pending = document.createElement("div");
  pending.className = "message assistant-message pending-message";
  pending.textContent = "Preparando uma resposta simples...";
  chatMessages.append(pending);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return pending;
}

function placeActiveLabel(card, word) {
  if (memoryMode || !card || !wordGrid.contains(card)) {
    activeWordLabel.hidden = true;
    return;
  }

  const cardRect = card.getBoundingClientRect();
  const gridRect = wordGrid.getBoundingClientRect();
  const x = cardRect.left - gridRect.left + cardRect.width / 2;
  const y = Math.max(2, cardRect.top - gridRect.top - 36);
  activeWordLabel.textContent = `${word.term} — ${word.translation}`;
  activeWordLabel.style.left = `${x}px`;
  activeWordLabel.style.top = `${y}px`;
  activeWordLabel.style.transform = "translateX(-50%)";
  activeWordLabel.hidden = false;
}

function revealWordOnBoard(word) {
  if (cardByTerm.has(word.term.toLocaleLowerCase("id-ID"))) return;

  activeFilter = "all";
  searchInput.value = "";
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.filter === "all");
  });
  currentPage = Math.floor((word.id - 1) / pageSize);
  renderWords();
}

function highlightWord(term) {
  if (activeCard) {
    activeCard.classList.remove("is-speaking");
  }

  const normalized = term.toLocaleLowerCase("id-ID").replace(/[.,!?;:]/g, "");
  const word = vocabulary.find((item) => item.term.toLocaleLowerCase("id-ID") === normalized);
  if (!word) {
    activeCard = null;
    activeWordLabel.hidden = true;
    return;
  }

  revealWordOnBoard(word);
  activeCard = cardByTerm.get(normalized) || null;
  if (activeCard) {
    activeCard.classList.add("is-speaking");
    placeActiveLabel(activeCard, word);
  }
}

function clearHighlight() {
  if (activeCard) {
    activeCard.classList.remove("is-speaking");
  }
  activeCard = null;
  activeWordLabel.hidden = true;
  window.clearInterval(speechFallback);
  speechFallback = null;
}

function getWordAtCharacter(text, charIndex) {
  const matches = [...text.matchAll(/[A-Za-zÀ-ÿ]+/g)];
  const match = matches.find((item) => charIndex >= item.index && charIndex < item.index + item[0].length);
  return match ? match[0] : null;
}

function speak(text, language = "id-ID") {
  if (!text.trim()) return;

  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    animateWords(text);
    announce("A fala não está disponível neste navegador; mostrando os destaques no quadro.");
    return;
  }

  window.speechSynthesis.cancel();
  clearHighlight();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.rate = 0.82;
  const indonesianVoice = window.speechSynthesis.getVoices().find((voice) => /^id([_-]|$)/i.test(voice.lang));
  if (indonesianVoice) {
    utterance.voice = indonesianVoice;
  }

  let receivedBoundary = false;
  const tokens = [...text.matchAll(/[A-Za-zÀ-ÿ]+/g)].map((match) => match[0]);
  let fallbackIndex = 0;

  utterance.onboundary = (event) => {
    const word = getWordAtCharacter(text, event.charIndex);
    if (word) {
      receivedBoundary = true;
      window.clearInterval(speechFallback);
      speechFallback = null;
      highlightWord(word);
    }
  };
  utterance.onend = clearHighlight;
  utterance.onerror = () => {
    clearHighlight();
    announce("Não foi possível reproduzir a fala. Tente novamente.");
  };

  if (tokens.length > 0) {
    speechFallback = window.setInterval(() => {
      if (receivedBoundary) {
        window.clearInterval(speechFallback);
        speechFallback = null;
        return;
      }
      if (fallbackIndex >= tokens.length) {
        clearHighlight();
        return;
      }
      highlightWord(tokens[fallbackIndex]);
      fallbackIndex += 1;
    }, 560);
    highlightWord(tokens[0]);
  }

  window.speechSynthesis.speak(utterance);
}

function animateWords(text) {
  window.clearInterval(speechFallback);
  clearHighlight();
  const tokens = [...text.matchAll(/[A-Za-zÀ-ÿ]+/g)].map((match) => match[0]);
  let index = 0;
  if (tokens.length === 0) return;
  highlightWord(tokens[0]);
  speechFallback = window.setInterval(() => {
    index += 1;
    if (index >= tokens.length) {
      clearHighlight();
      return;
    }
    highlightWord(tokens[index]);
  }, 560);
}

async function generatePhrase() {
  if (selectedWords.length === 0 || isBusy) return;
  const words = selectedWords.map((word) => word.term);
  openChat();
  appendMessage("user", `Monte uma frase com: ${words.join(", ")}`);
  const pending = addPendingMessage();
  setBusy(true);

  try {
    const result = await callAI("/api/phrase", { words });
    pending.remove();
    appendMessage("assistant", result.phrase, result.translation, true);
    conversationHistory.push(
      { role: "user", content: `Monte uma frase com: ${words.join(", ")}` },
      { role: "assistant", content: `${result.phrase}\nPT: ${result.translation}` }
    );
    speak(result.phrase);
  } catch (error) {
    pending.remove();
    appendMessage("assistant", `Não consegui gerar a frase. ${error.message}`);
    announce(error.message);
  } finally {
    setBusy(false);
  }
}

async function sendChatMessage(rawMessage) {
  const message = rawMessage.trim();
  if (!message || isBusy) return;
  chatInput.value = "";
  appendMessage("user", message);
  const pending = addPendingMessage();
  setBusy(true);

  try {
    const result = await callAI("/api/chat", {
      message,
      selectedWords: selectedWords.map((word) => word.term),
      history: conversationHistory.slice(-8)
    });
    pending.remove();
    appendMessage("assistant", result.phrase, result.translation, true);
    conversationHistory.push(
      { role: "user", content: message },
      { role: "assistant", content: `${result.phrase}\nPT: ${result.translation}` }
    );
    conversationHistory = conversationHistory.slice(-12);
    speak(result.phrase);
  } catch (error) {
    pending.remove();
    appendMessage("assistant", `Não consegui responder. ${error.message}`);
    announce(error.message);
  } finally {
    setBusy(false);
  }
}

function selectWordByNumber(rawValue) {
  const value = rawValue.trim();
  if (!/^\d{1,3}$/.test(value)) {
    announce("Digite o número da palavra, de 001 a 200.");
    numberInput.focus();
    return;
  }

  const id = Number.parseInt(value, 10);
  const word = vocabulary[id - 1];
  if (!word) {
    announce("Esse número não existe. Escolha um número de 001 a 200.");
    numberInput.focus();
    return;
  }

  activeFilter = "all";
  searchInput.value = "";
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.filter === "all");
  });
  currentPage = Math.floor((word.id - 1) / pageSize);
  renderWords();
  addWord(word);
  numberInput.value = "";
  numberInput.focus();
}

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    currentPage = 0;
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip === button);
    });
    renderWords();
  });
});

searchInput.addEventListener("input", () => {
  currentPage = 0;
  renderWords();
});
pageSizeSelect.addEventListener("change", () => {
  pageSize = Number.parseInt(pageSizeSelect.value, 10);
  currentPage = 0;
  renderWords();
});
translationToggle.addEventListener("change", renderWords);
memoryToggle.addEventListener("change", () => {
  memoryMode = memoryToggle.checked;
  renderWords();
  if (memoryMode) activeWordLabel.hidden = true;
});
document.querySelector("#previous-page").addEventListener("click", () => {
  currentPage = Math.max(0, currentPage - 1);
  renderWords();
});
document.querySelector("#next-page").addEventListener("click", () => {
  currentPage += 1;
  renderWords();
});
document.querySelector("#number-form").addEventListener("submit", (event) => {
  event.preventDefault();
  selectWordByNumber(numberInput.value);
});
document.querySelector("#clear-button").addEventListener("click", () => {
  selectedWords = [];
  renderSelectedWords();
});
speakButton.addEventListener("click", () => speak(getSentence()));
generateButton.addEventListener("click", generatePhrase);
chatToggle.addEventListener("click", openChat);
document.querySelector("#minimize-chat").addEventListener("click", minimizeChat);
document.querySelector("#play-sample").addEventListener("click", () => speak(SAMPLE_PHRASE));
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendChatMessage(chatInput.value);
});

document.querySelector("#open-analyzer").addEventListener("click", () => {
  analysisDialog.showModal();
  analysisText.focus();
});
document.querySelector("#close-analyzer").addEventListener("click", () => {
  analysisDialog.close();
});
document.querySelector("#analyze-local").addEventListener("click", () => {
  analysisStatus.textContent = "";
  try {
    analyzePastedText();
    analysisStatus.textContent = "Análise local concluída; o texto permaneceu neste navegador.";
  } catch (error) {
    analysisStatus.textContent = error.message;
  }
});
analysisText.addEventListener("input", () => {
  analysisAiConsent.checked = false;
  analysisResults.hidden = true;
  analysisStatus.textContent = "";
  updateAnalyzerControls();
});
analysisAiConsent.addEventListener("change", updateAnalyzerControls);
analysisAiButton.addEventListener("click", classifyTextCandidatesWithAI);

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && !chatPanel.hidden) {
    minimizeChat();
  }
});

loadVocabulary().catch((error) => {
  wordGrid.hidden = true;
  emptyState.hidden = false;
  emptyState.textContent = error.message;
  announce(error.message);
  console.error(error);
});
