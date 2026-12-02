const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let extractorPromise;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      const { pipeline } = await import("@huggingface/transformers");
      return pipeline("feature-extraction", MODEL_ID, { dtype: "q8" });
    })();
    extractorPromise.catch(() => {
      extractorPromise = undefined;
    });
  }
  return extractorPromise;
}

async function embedTexts(texts) {
  if (!Array.isArray(texts) || texts.some((text) => typeof text !== "string")) {
    throw new TypeError("Embedding input must be an array of text.");
  }
  if (texts.length === 0) return [];

  try {
    const extractor = await getExtractor();
    const output = await extractor(texts, { pooling: "mean", normalize: true });
    const vectors = output.tolist();
    if (!Array.isArray(vectors) || vectors.length !== texts.length) {
      throw new Error("Embedding model returned an unexpected number of vectors.");
    }
    return vectors.map((vector) => {
      if (!Array.isArray(vector) || vector.some((value) => !Number.isFinite(value))) {
        throw new Error("Embedding model returned an invalid vector.");
      }
      return vector;
    });
  } catch (error) {
    const embeddingError = new Error("The local embedding model could not be loaded or run.");
    embeddingError.name = "LocalEmbeddingError";
    embeddingError.cause = error;
    throw embeddingError;
  }
}

module.exports = { embedTexts, MODEL_ID };
