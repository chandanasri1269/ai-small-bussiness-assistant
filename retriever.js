const { chunkDocuments, BUSINESS_GUIDES } = require("./knowledge-base");
const { embedTexts: localEmbedTexts } = require("./embeddings");

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "about", "can", "do", "for", "from", "how", "i", "in",
  "is", "it", "me", "my", "of", "on", "or", "should", "the", "this", "to", "what",
  "when", "with", "without", "would", "you", "your"
]);

class KnowledgeRetrievalError extends Error {
  constructor(cause) {
    super("Local knowledge search could not start. Connect to the internet for the first model download, then try again.");
    this.name = "KnowledgeRetrievalError";
    this.status = 503;
    this.cause = cause;
  }
}

function isValidVector(vector) {
  return Array.isArray(vector) && vector.length > 0 && vector.every(Number.isFinite);
}

function cosineSimilarity(left, right) {
  if (!isValidVector(left) || !isValidVector(right) || left.length !== right.length) return -1;
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] * left[index];
    rightMagnitude += right[index] * right[index];
  }
  if (leftMagnitude === 0 || rightMagnitude === 0) return -1;
  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

function terms(text) {
  return new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((word) => {
    if (word === "pricing") return "price";
    if (word === "sales") return "sale";
    if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
    if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
    if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
    if (word.endsWith("s") && word.length > 3) return word.slice(0, -1);
    return word;
  }).filter((word) => word.length > 2 && !STOP_WORDS.has(word)));
}

function lexicalRelevance(query, chunk) {
  const queryTerms = [...terms(query)];
  if (!queryTerms.length) return 0;
  const titleTerms = terms(chunk.title);
  const contentTerms = terms(chunk.text);
  let matchedWeight = 0;
  for (const term of queryTerms) {
    if (titleTerms.has(term)) matchedWeight += 2;
    else if (contentTerms.has(term)) matchedWeight += 1;
  }
  return matchedWeight / (queryTerms.length * 2);
}

function createKnowledgeRetriever({
  documents = BUSINESS_GUIDES,
  embedTexts = localEmbedTexts,
  maxChars = 700,
  overlapChars = 100,
  topK = 3,
  minScore = 0.37
} = {}) {
  const chunks = chunkDocuments(documents, { maxChars, overlapChars });
  let indexPromise;

  async function getIndex() {
    if (!indexPromise) {
      indexPromise = (async () => {
        const vectors = await embedTexts(chunks.map((chunk) => `${chunk.title}. ${chunk.text}`));
        if (!Array.isArray(vectors) || vectors.length !== chunks.length || vectors.some((vector) => !isValidVector(vector))) {
          throw new Error("The embedding service returned an invalid knowledge index.");
        }
        const dimensions = vectors[0]?.length;
        if (!dimensions || vectors.some((vector) => vector.length !== dimensions)) {
          throw new Error("The embedding service returned inconsistent vector sizes.");
        }
        return chunks.map((chunk, index) => ({ ...chunk, vector: vectors[index] }));
      })().catch((error) => {
        indexPromise = undefined;
        throw new KnowledgeRetrievalError(error);
      });
    }
    return indexPromise;
  }

  return async function retrieve(query) {
    if (typeof query !== "string" || !query.trim()) return [];
    if (!chunks.length) return [];
    try {
      const [index, queryVectors] = await Promise.all([getIndex(), embedTexts([query.trim()])]);
      const queryVector = queryVectors && queryVectors[0];
      if (!isValidVector(queryVector)) throw new Error("The embedding service returned an invalid query vector.");
      return index.map(({ vector, ...chunk }) => ({
        ...chunk,
        score: 0.8 * cosineSimilarity(queryVector, vector) + 0.2 * lexicalRelevance(query, chunk)
      }))
        .filter((chunk) => chunk.score >= minScore)
        .sort((left, right) => right.score - left.score)
        .slice(0, topK);
    } catch (error) {
      if (error instanceof KnowledgeRetrievalError) throw error;
      throw new KnowledgeRetrievalError(error);
    }
  };
}

module.exports = { cosineSimilarity, createKnowledgeRetriever, KnowledgeRetrievalError, lexicalRelevance };
