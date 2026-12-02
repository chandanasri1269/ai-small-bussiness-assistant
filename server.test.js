const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createServer } = require("./server");
const { KnowledgeRetrievalError } = require("./retriever");

function providerResponse(status, payload) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => payload
  };
}

function successfulProvider(calls = []) {
  return async (url, options) => {
    if (url.endsWith("/models")) {
      calls.push({ endpoint: "models" });
      return providerResponse(200, { data: [{ id: "test-model" }] });
    }
    calls.push({ endpoint: "completion", body: JSON.parse(options.body) });
    return providerResponse(200, { choices: [{ message: { content: "Try one measurable change and review the results next week." } }] });
  };
}

async function startApp(t, {
  apiKey = "test-key",
  fetchImpl = successfulProvider(),
  model = "test-model",
  retrieveKnowledge = async () => []
} = {}) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "brightbiz-test-"));
  const server = createServer({
    env: { GROQ_API_KEY: apiKey, GROQ_MODEL: model, PORT: "0" },
    fetchImpl,
    profileFile: path.join(directory, "profile.json"),
    retrieveKnowledge
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    fs.rmSync(directory, { recursive: true, force: true });
  });
  const { port } = server.address();
  return `http://127.0.0.1:${port}`;
}

async function post(base, route, body) {
  const response = await fetch(`${base}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

test("health and static pages are available without exposing API credentials", async (t) => {
  const base = await startApp(t, { apiKey: "" });
  const health = await fetch(`${base}/api/health`).then((response) => response.json());
  const page = await fetch(base).then((response) => response.text());
  const quizEngine = await fetch(`${base}/quiz-engine.js`).then((response) => response.text());
  const logoResponse = await fetch(`${base}/brand-logo.svg`);
  const logo = await logoResponse.text();

  assert.equal(health.ok, true);
  assert.equal(health.provider, "Groq");
  assert.equal(health.aiConfigured, false);
  assert.equal(JSON.stringify(health).includes("test-key"), false);
  assert.match(page, /AI toolkit/);
  assert.match(page, /quiz-engine\.js/);
  assert.match(quizEngine, /calculateQuizResult/);
  assert.equal(logoResponse.status, 200);
  assert.match(logoResponse.headers.get("content-type"), /image\/svg\+xml/);
  assert.match(logo, /Brightbiz storefront logo/);
});

test("chat uses the Groq model, business profile, and prior conversation", async (t) => {
  const calls = [];
  const base = await startApp(t, { fetchImpl: successfulProvider(calls) });
  const profile = await fetch(`${base}/api/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Sunrise", type: "Bakery", goal: "Grow weekday sales" })
  }).then((response) => response.json());
  const result = await post(base, "/api/chat", {
    question: "How do I improve sales this week?",
    history: [{ role: "user", content: "My bakery is quiet on weekdays." }]
  });

  assert.equal(profile.profile.type, "Bakery");
  assert.equal(result.status, 200);
  assert.equal(result.body.mode, "ai");
  assert.match(result.body.answer, /measurable change/);
  assert.equal(calls[0].endpoint, "models");
  assert.equal(calls[1].body.model, "test-model");
  assert.equal(calls[1].body.messages[0].content.includes("Bakery"), true);
  assert.equal(calls[1].body.messages.some((message) => message.content.includes("quiet on weekdays")), true);
});

test("chat retrieves local guide context and returns the guide sources", async (t) => {
  const calls = [];
  const retrieveCalls = [];
  const base = await startApp(t, {
    fetchImpl: successfulProvider(calls),
    retrieveKnowledge: async (question) => {
      retrieveCalls.push(question);
      return [{
        id: "pricing-fundamentals-1",
        title: "Pricing and product costs",
        text: "Calculate full costs before setting a product price.",
        score: 0.81
      }];
    }
  });
  const result = await post(base, "/api/chat", {
    question: "What about Instagram?",
    history: [{ role: "user", content: "My bakery sales are low." }]
  });

  assert.equal(result.status, 200);
  assert.deepEqual(retrieveCalls, ["What about Instagram?\nMy bakery sales are low."]);
  assert.deepEqual(result.body.sources, ["Pricing and product costs"]);
  assert.match(calls[1].body.messages[0].content, /retrieved small-business guide passages/i);
  assert.match(calls[1].body.messages[0].content, /Calculate full costs before setting a product price/);
});

test("chat reports local embedding initialization failures without sending a Groq request", async (t) => {
  let providerCalls = 0;
  const base = await startApp(t, {
    fetchImpl: async () => {
      providerCalls += 1;
      return successfulProvider()("https://api.groq.com/openai/v1/models");
    },
    retrieveKnowledge: async () => {
      throw new KnowledgeRetrievalError(new Error("private model loader detail"));
    }
  });
  const result = await post(base, "/api/chat", { question: "How can I grow my small business?" });

  assert.equal(result.status, 503);
  assert.match(result.body.error, /first model download/);
  assert.equal(providerCalls, 0);
  assert.equal(JSON.stringify(result.body).includes("private model loader detail"), false);
});

test("empty and unrelated questions are handled without an AI request", async (t) => {
  const calls = [];
  const base = await startApp(t, { fetchImpl: successfulProvider(calls) });
  const empty = await post(base, "/api/chat", { question: "  " });
  const unrelated = await post(base, "/api/chat", { question: "What is the weather today?" });

  assert.equal(empty.status, 400);
  assert.match(empty.body.error, /enter a question/i);
  assert.equal(unrelated.status, 200);
  assert.equal(unrelated.body.mode, "out-of-scope");
  assert.match(unrelated.body.answer, /AI Small Business Assistant/);
  assert.equal(calls.length, 0);
});

test("business tools use Groq and validate their required fields", async (t) => {
  const calls = [];
  const base = await startApp(t, { fetchImpl: successfulProvider(calls) });
  const cases = [
    ["business-ideas", { interests: "Baking", skills: "Recipe development", budget: "$500" }],
    ["marketing", { businessType: "Bakery", product: "Fresh bread", platform: "Instagram" }],
    ["social-content", { businessType: "Clothing shop", product: "Handmade jackets", platform: "Instagram" }],
    ["customer-growth", { businessType: "Cafe", challenge: "Few repeat customers" }],
    ["business-plan", { businessType: "Repair service", idea: "Mobile bicycle repairs" }],
    ["pricing", { product: "Bread", unitCost: "$2", sellingPrice: "$5" }]
  ];
  for (const [tool, inputs] of cases) {
    const result = await post(base, "/api/tools", { tool, inputs });
    assert.equal(result.status, 200, `${tool} should return an AI response`);
    assert.equal(result.body.mode, "ai");
    assert.match(result.body.answer, /measurable change/);
  }
  const missing = await post(base, "/api/tools", {
    tool: "pricing",
    inputs: { product: "Bread" }
  });
  const invalidTool = await post(base, "/api/tools", { tool: "unknown", inputs: {} });
  const invalidPlatform = await post(base, "/api/tools", {
    tool: "social-content",
    inputs: { businessType: "Bakery", product: "Bread", platform: "Unlisted network" }
  });

  assert.equal(calls.filter((call) => call.endpoint === "completion").length, cases.length);
  const completions = calls.filter((call) => call.endpoint === "completion");
  assert.match(completions[2].body.messages[0].content, /social content/i);
  assert.equal(missing.status, 400);
  assert.match(missing.body.error, /unitCost/);
  assert.equal(invalidTool.status, 400);
  assert.equal(invalidPlatform.status, 400);
});

test("growth, marketing, and sales pages use the same live-AI service", async (t) => {
  const calls = [];
  const base = await startApp(t, { fetchImpl: successfulProvider(calls) });
  const growth = await post(base, "/api/growth", { challenge: "Low sales", details: "Fewer weekday orders" });
  const marketing = await post(base, "/api/marketing", {
    type: "Bakery",
    product: "Fresh bread",
    audience: "Nearby families",
    platform: "Google / Local promotion"
  });
  const sales = await post(base, "/api/sales", { challenge: "Low order value", details: "Most customers buy one item" });

  assert.equal(growth.status, 200);
  assert.equal(marketing.status, 200);
  assert.equal(sales.status, 200);
  assert.equal(calls.filter((call) => call.endpoint === "completion").length, 3);
  assert.match(calls[2].body.messages[1].content, /Google \/ Local promotion/);
});

test("missing and rejected Groq keys produce safe, actionable errors", async (t) => {
  let requests = 0;
  const noKey = await startApp(t, { apiKey: "", fetchImpl: async () => { requests++; } });
  const missing = await post(noKey, "/api/chat", { question: "How can I grow my small business?" });
  assert.equal(missing.status, 503);
  assert.match(missing.body.error, /GROQ_API_KEY/);
  assert.equal(requests, 0);

  const invalidKey = await startApp(t, {
    fetchImpl: async () => providerResponse(401, { error: { message: "private provider detail" } })
  });
  const rejected = await post(invalidKey, "/api/chat", { question: "How can I grow my small business?" });
  assert.equal(rejected.status, 401);
  assert.match(rejected.body.error, /Groq rejected the configured API key/);
  assert.equal(JSON.stringify(rejected.body).includes("private provider detail"), false);
});

test("unsupported model, rate limit, and network errors are returned safely", async (t) => {
  const unsupported = await startApp(t, {
    fetchImpl: async () => providerResponse(200, { data: [{ id: "other-model" }] })
  });
  const modelError = await post(unsupported, "/api/chat", { question: "How can I grow my small business?" });
  assert.equal(modelError.status, 400);
  assert.match(modelError.body.error, /GROQ_MODEL/);

  const limited = await startApp(t, {
    fetchImpl: async () => providerResponse(429, { error: { message: "private rate details" } })
  });
  const rateError = await post(limited, "/api/chat", { question: "How can I grow my small business?" });
  assert.equal(rateError.status, 429);
  assert.match(rateError.body.error, /rate-limiting/);

  const offline = await startApp(t, {
    fetchImpl: async () => { throw new Error("private network detail"); }
  });
  const networkError = await post(offline, "/api/chat", { question: "How can I grow my small business?" });
  assert.equal(networkError.status, 502);
  assert.match(networkError.body.error, /internet connection/);
  assert.equal(JSON.stringify(networkError.body).includes("private network detail"), false);
});

test("CORS rejects unconfigured external origins", async (t) => {
  const base = await startApp(t);
  const response = await fetch(`${base}/api/health`, { headers: { Origin: "https://example.invalid" } });
  assert.equal(response.status, 403);
  assert.match((await response.json()).error, /not allowed/);
});
