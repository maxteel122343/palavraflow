import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../worker.js";

const vocabulary = JSON.parse(
  await readFile(new URL("../vocabulary.json", import.meta.url), "utf8")
);

function createRequest(body) {
  return new Request("http://localhost/api/analyze-vocabulary", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}

function createEnvironment(runAI) {
  return {
    ASSETS: {
      fetch: async () => new Response(JSON.stringify(vocabulary), { status: 200 })
    },
    AI: {
      run: runAI
    }
  };
}

test("classifies only supplied out-of-package candidates", async () => {
  let aiCalls = 0;
  const env = createEnvironment(async (_model, input) => {
    aiCalls += 1;
    assert.match(input.messages[1].content, /musik/);
    return {
      response: JSON.stringify({
        items: [{
          term: "musik",
          translation: "música",
          part: "noun",
          importance: "high",
          reason: "É um tema central neste texto."
        }]
      })
    };
  });

  const response = await worker.fetch(
    createRequest({
      text: "Saya suka musik.",
      candidates: [{ term: "musik", count: 1 }]
    }),
    env
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.items[0].term, "musik");
  assert.equal(result.items[0].importance, "high");
  assert.equal(aiCalls, 1);
});

test("rejects a candidate that is already in the current package", async () => {
  let aiCalls = 0;
  const env = createEnvironment(async () => {
    aiCalls += 1;
    return { response: "{}" };
  });

  const response = await worker.fetch(
    createRequest({
      text: "Saya suka.",
      candidates: [{ term: "saya", count: 1 }]
    }),
    env
  );
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.match(result.error, /já pertence ao pacote/);
  assert.equal(aiCalls, 0);
});

test("returns an explicit error when the model does not return JSON", async () => {
  const env = createEnvironment(async () => ({ response: "not JSON" }));
  const response = await worker.fetch(
    createRequest({
      text: "Saya suka musik.",
      candidates: [{ term: "musik", count: 1 }]
    }),
    env
  );
  const result = await response.json();

  assert.equal(response.status, 502);
  assert.match(result.error, /JSON válido/);
});

test("rejects pasted text above the analysis limit", async () => {
  let aiCalls = 0;
  const env = createEnvironment(async () => {
    aiCalls += 1;
    return { response: "{}" };
  });
  const response = await worker.fetch(
    createRequest({
      text: "a".repeat(12001),
      candidates: [{ term: "musik", count: 1 }]
    }),
    env
  );
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.match(result.error, /12000 caracteres/);
  assert.equal(aiCalls, 0);
});
