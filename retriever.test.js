const test = require("node:test");
const assert = require("node:assert/strict");
const { chunkDocument } = require("./knowledge-base");
const { cosineSimilarity, createKnowledgeRetriever, KnowledgeRetrievalError } = require("./retriever");

test("knowledge guides are split into bounded overlapping chunks", () => {
  const text = Array.from({ length: 10 }, (_, index) => `Sentence ${index} covers a practical business topic.`).join(" ");
  const chunks = chunkDocument({ id: "guide", title: "Guide", text }, { maxChars: 120, overlapChars: 20 });

  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.text.length <= 120));
  assert.ok(chunks.every((chunk) => chunk.documentId === "guide" && chunk.title === "Guide"));
  assert.ok(chunks[1].text.includes(chunks[0].text.slice(-8).trim()));
});

test("retriever ranks relevant embedded chunks and reuses the knowledge index", async () => {
  let indexedTexts;
  const embedTexts = async (texts) => {
    if (!indexedTexts) indexedTexts = texts;
    return texts.map((text) => /pricing|price|margin/i.test(text) ? [0, 1] : [1, 0]);
  };
  const retrieve = createKnowledgeRetriever({
    documents: [
      { id: "sales", title: "Sales guide", text: "Track enquiries and purchases to diagnose sales performance." },
      { id: "pricing", title: "Pricing guide", text: "Calculate full costs and gross margin before setting a price." }
    ],
    embedTexts,
    maxChars: 700,
    overlapChars: 80,
    minScore: 0.5
  });

  const result = await retrieve("How do I price this product?");
  await retrieve("What margin should I use?");

  assert.equal(result[0].title, "Pricing guide");
  assert.equal(indexedTexts.length, 2);
  assert.ok(result[0].score >= 0.5);
});

test("hybrid ranking prefers exact guide topics when semantic scores are tied", async () => {
  const retrieve = createKnowledgeRetriever({
    documents: [
      { id: "marketing", title: "Marketing guide", text: "Promote products with useful content." },
      { id: "pricing", title: "Pricing guide", text: "Price products by calculating the full unit cost." }
    ],
    embedTexts: async (texts) => texts.map(() => [1, 0]),
    minScore: 0.37
  });

  const result = await retrieve("How do I price a product?");

  assert.equal(result[0].title, "Pricing guide");
});

test("cosine similarity rejects mismatched or empty vectors", () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1], [1, 0]), -1);
  assert.equal(cosineSimilarity([0, 0], [1, 0]), -1);
});

test("embedding failures surface as a clear retrieval error", async () => {
  const retrieve = createKnowledgeRetriever({
    documents: [{ id: "guide", title: "Guide", text: "A short business guide." }],
    embedTexts: async () => { throw new Error("provider detail"); }
  });

  await assert.rejects(retrieve("business guide"), (error) => {
    assert.ok(error instanceof KnowledgeRetrievalError);
    assert.equal(error.status, 503);
    assert.match(error.message, /first model download/);
    return true;
  });
});
