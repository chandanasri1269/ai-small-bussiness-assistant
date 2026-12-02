const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateQuizResult } = require("../quiz-engine");

const questions = Array.from({ length: 10 }, (_, index) => ({ answer: index % 4 }));

test("quiz scoring counts each correct answer once", () => {
  const result = calculateQuizResult(questions, questions.map((question) => question.answer));
  assert.deepEqual(result, {
    score: 10,
    percentage: 100,
    message: "Excellent! You have a strong grasp of business basics."
  });
});

test("quiz percentage and performance messages use the requested bands", () => {
  const scoreFor = (count) => calculateQuizResult(questions, questions.map((question, index) =>
    index < count ? question.answer : (question.answer + 1) % 4));
  assert.equal(scoreFor(8).message.startsWith("Excellent"), true);
  assert.equal(scoreFor(6).message.startsWith("Good job"), true);
  assert.equal(scoreFor(4).message.startsWith("Keep learning"), true);
  assert.equal(scoreFor(3).message, "Review the Business Tips and try again!");
});

test("repeated answer values cannot award extra points", () => {
  const result = calculateQuizResult(questions, Array(10).fill(questions[0].answer));
  assert.equal(result.score, questions.filter((question) => question.answer === questions[0].answer).length);
});
