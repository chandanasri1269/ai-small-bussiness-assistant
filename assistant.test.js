const test = require("node:test");
const assert = require("node:assert/strict");
const { demoResponse, isBusinessQuestion } = require("./assistant");

const cases = [
  ["How can I increase my sales?", /sales|enquir|customer|offer/i],
  ["My bakery sales are low. What should I do?", /bakery|bake|pastry/i],
  ["How can I get more customers from Instagram?", /instagram|profile|post/i],
  ["Give me a 7-day marketing plan for my clothing shop.", /Day 1[\s\S]*Day 7/i],
  ["How should I price my products?", /cost|price|margin/i],
  ["My customers are not returning. What should I do?", /return|customer|repeat/i],
  ["How can I reduce unnecessary expenses?", /expense|cost|spend/i],
  ["How can I compete with nearby businesses?", /compete|competition|differentiat/i],
  ["How can I improve customer service?", /service|customer|complaint/i],
  ["What should I do if my sales suddenly decrease?", /sales|enquir|orders|customer/i]
];

for (const [question, relevant] of cases) {
  test(`demo answer stays relevant: ${question}`, () => {
    const result = demoResponse(question);
    assert.match(result.answer, relevant);
    assert.ok(result.answer.length > 80);
  });
}

test("backend recognizes all ten requested business questions", () => {
  for (const [question] of cases) {
    assert.equal(isBusinessQuestion(question), true, `Expected business question to be accepted: ${question}`);
  }
  assert.equal(isBusinessQuestion("I run a cafe and weekday sales are falling."), true);
});

test("bakery profile is used to personalize otherwise general advice", () => {
  const result = demoResponse("How can I attract more customers?", { type: "Bakery" });
  assert.match(result.answer, /bakery/i);
});

test("clothing-shop weekly plan includes clothing-specific actions", () => {
  const result = demoResponse("Give me a 7-day marketing plan for my clothing shop.");
  assert.match(result.answer, /try-on|outfit/i);
  assert.match(result.answer, /Day 7/);
});

test("vague questions prompt for context", () => {
  assert.equal(demoResponse("Help").intent, "clarification");
});

test("unrelated questions are politely redirected", () => {
  assert.equal(demoResponse("What is the weather today?").intent, "out-of-scope");
});
