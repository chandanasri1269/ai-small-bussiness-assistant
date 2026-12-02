(function initializeQuizEngine(root) {
  function performanceMessage(percentage) {
    if (percentage >= 80) return "Excellent! You have a strong grasp of business basics.";
    if (percentage >= 60) return "Good job! Keep building your business knowledge.";
    if (percentage >= 40) return "Keep learning! A few helpful ideas are just ahead.";
    return "Review the Business Tips and try again!";
  }

  function calculateQuizResult(questions, answers) {
    if (!Array.isArray(questions) || !Array.isArray(answers)) {
      throw new TypeError("Quiz questions and answers must be arrays.");
    }
    const score = questions.reduce((total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0), 0);
    const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return { score, percentage, message: performanceMessage(percentage) };
  }

  const api = Object.freeze({ calculateQuizResult, performanceMessage });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuizEngine = api;
})(globalThis);
