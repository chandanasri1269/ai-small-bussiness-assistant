const app = document.querySelector("#app");
const pageCrumb = document.querySelector("#pageCrumb");
const toast = document.querySelector("#toast");
const STORAGE = { chat: "brightbiz-chat-v1", quiz: "brightbiz-quiz-v1" };

const quizQuestions = [
  { topic: "Marketing", question: "What is a useful first step when planning marketing?", options: ["Promote to everyone", "Define a specific target customer", "Spend the full budget immediately", "Copy a competitor's posts"], answer: 1, explanation: "Knowing your target customer helps you choose relevant messages, channels, and offers." },
  { topic: "Sales", question: "Which measure helps show how well enquiries turn into sales?", options: ["Conversion rate", "Number of staff birthdays", "Logo size", "Opening year"], answer: 0, explanation: "Conversion rate compares completed sales with enquiries or visits over the same period." },
  { topic: "Customers", question: "What is a good way to understand customer needs?", options: ["Assume what they want", "Ask and listen to customers", "Ignore complaints", "Only ask competitors"], answer: 1, explanation: "Direct, respectful customer feedback helps you learn what is useful and what needs improvement." },
  { topic: "Pricing", question: "What should a sustainable product price account for?", options: ["Only the materials", "Full costs and desired profit", "Only the cheapest competitor", "The owner's guess"], answer: 1, explanation: "A sustainable price considers direct costs, overhead, fees, and the profit your business needs." },
  { topic: "Expenses", question: "What is a sensible way to find unnecessary expenses?", options: ["Stop all marketing", "Review recent spending by category", "Stop tracking purchases", "Buy more stock"], answer: 1, explanation: "A categorized spending review helps spot waste without cutting costs that support good service or sales." },
  { topic: "Business planning", question: "A useful short-term business goal should be…", options: ["Measurable and time-bound", "Secret from the team", "Based only on hope", "Impossible to check"], answer: 0, explanation: "A measurable goal with a deadline makes it easier to track progress and adjust your plan." },
  { topic: "Digital marketing", question: "What should a business profile online make easy to find?", options: ["A personal password", "How to contact or buy", "Unrelated news", "Competitor details"], answer: 1, explanation: "Clear contact details, opening hours, location, and ordering steps help customers take action." },
  { topic: "Customer retention", question: "What is a practical way to encourage repeat purchases?", options: ["Make service harder", "Offer helpful follow-up and consistent service", "Send daily unsolicited messages", "Hide contact details"], answer: 1, explanation: "Reliable service and relevant follow-up build trust; contact customers only with appropriate permission." },
  { topic: "Branding", question: "A strong brand helps customers understand…", options: ["What the business offers and what makes it distinct", "Only the business owner's hobbies", "A rival's private plans", "Nothing about the product"], answer: 0, explanation: "A clear brand communicates what you offer and why the right customers might choose you." },
  { topic: "Business growth", question: "Before making a large expansion, a business should…", options: ["Borrow as much as possible", "Check demand, costs, and capacity", "Ignore cash flow", "Stop listening to customers"], answer: 1, explanation: "Validate demand and review cash flow and capacity before making a costly commitment." }
];

const tips = [
  { category: "Marketing", title: "Make your offer easy to understand", text: "Tell customers what you sell, who it helps, and how to buy in one clear message." },
  { category: "Marketing", title: "Choose one channel to start", text: "Focus on the platform your target customers already use, then measure enquiries before adding more." },
  { category: "Sales", title: "Follow up with genuine enquiries", text: "A helpful, timely reply can remove friction. Ask what information the customer still needs." },
  { category: "Sales", title: "Track the whole sales path", text: "Count enquiries, orders, average order value, and repeat sales to find where improvement matters." },
  { category: "Customers", title: "Ask one useful question", text: "A short, open question after a purchase can reveal what customers value and what to improve." },
  { category: "Customers", title: "Resolve problems clearly", text: "Confirm the issue, set expectations, and follow up to make sure your solution worked." },
  { category: "Finance basics", title: "Separate business records", text: "Keep business income and expenses organized so you can understand cash flow and prepare records." },
  { category: "Finance basics", title: "Know your cost per sale", text: "Include materials, fees, packaging, labour, delivery, and a fair share of overheads." },
  { category: "Productivity", title: "Plan three priorities", text: "Pick the few actions most likely to help customers or protect cash, and schedule them first." },
  { category: "Digital presence", title: "Keep details up to date", text: "Check opening hours, location, service area, contact details, and ordering steps on your profiles." },
  { category: "Growth", title: "Test before scaling", text: "Try a small version of a new offer, track the cost and response, and expand only when results support it." },
  { category: "Growth", title: "Learn from customers who leave", text: "Ask for candid feedback respectfully and look for patterns before changing your whole business." }
];

const quizStudyGuide = [
  { topic: "Marketing", text: "Choose the people you want to serve, understand what they need, and tell them clearly how your offer can help." },
  { topic: "Sales", text: "Make it easy for an interested customer to understand the offer, ask questions, and complete a purchase." },
  { topic: "Customers", text: "Ask customers what they need, listen carefully, and use feedback to improve the product or service." },
  { topic: "Pricing", text: "A price should account for the full cost of a sale and leave a sustainable margin; the cheapest price is not always best." },
  { topic: "Expenses", text: "Review spending by category to find waste, but protect costs that support safety, quality, and valuable customer service." },
  { topic: "Business planning", text: "Set a clear goal that can be measured by a date, then choose small actions and review progress." },
  { topic: "Digital marketing", text: "Keep business details accurate online and make it simple for people to contact, visit, book, or buy." },
  { topic: "Customer retention", text: "Good experiences encourage repeat visits. Helpful follow-up should be relevant and respect customer permission." },
  { topic: "Branding", text: "A brand helps people recognize the business and understand what it offers, who it serves, and what makes it distinct." },
  { topic: "Business growth", text: "Before expanding, check customer demand, costs, cash flow, and capacity. Test a small step before making a big commitment." }
];

const pageNames = {
  home: "Overview", chat: "AI assistant", growth: "Growth planner", marketing: "Marketing studio",
  sales: "Sales coach", tools: "AI toolkit", learning: "Business learning", tips: "Business tips", quiz: "Business quiz", profile: "Business profile",
  dashboard: "Dashboard"
};
const AI_TOOLS = {
  "business-ideas": {
    label: "Business ideas",
    title: "Find a business idea that fits.",
    description: "Share your interests, skills, budget, or location for ideas you can validate.",
    resultTitle: "Business ideas from Groq",
    fields: [
      { name: "interests", label: "Interests or business direction", placeholder: "What do you enjoy or want to explore?", kind: "textarea", required: true },
      { name: "skills", label: "Skills or experience", placeholder: "What can you already do?" },
      { name: "budget", label: "Starting budget", placeholder: "Amount and currency, if known" },
      { name: "location", label: "Location or market", placeholder: "City, area, or online" }
    ]
  },
  marketing: {
    label: "Marketing",
    title: "Make a marketing plan.",
    description: "Get a strategy, promotional ideas, sample ads, and a seven-day starter plan.",
    resultTitle: "Your Groq marketing plan",
    fields: [
      { name: "businessType", label: "Business type", placeholder: "e.g. Local bakery", required: true },
      { name: "product", label: "Product or service", placeholder: "What do you offer?", required: true },
      { name: "audience", label: "Target customers", placeholder: "Who do you want to reach?" },
      { name: "budget", label: "Marketing budget", placeholder: "Budget and currency, if known" },
      { name: "platform", label: "Main platform", kind: "select", options: ["Instagram", "WhatsApp", "Facebook", "YouTube", "Google / Local promotion"] }
    ]
  },
  "social-content": {
    label: "Social content",
    title: "Create social content.",
    description: "Generate fresh captions, post ideas, hashtags, and a short content calendar.",
    resultTitle: "Social content from Groq",
    fields: [
      { name: "businessType", label: "Business type", placeholder: "e.g. Clothing shop", required: true },
      { name: "product", label: "Product or service", placeholder: "What should the content feature?", required: true },
      { name: "audience", label: "Target audience", placeholder: "Who will read this?" },
      { name: "platform", label: "Platform", kind: "select", options: ["Instagram", "WhatsApp", "Facebook", "YouTube"] },
      { name: "tone", label: "Tone", placeholder: "e.g. Friendly, playful, expert" }
    ]
  },
  "customer-growth": {
    label: "Customer growth",
    title: "Build customer momentum.",
    description: "Find practical ways to attract the right customers and encourage them to return.",
    resultTitle: "Customer growth advice from Groq",
    fields: [
      { name: "businessType", label: "Business type", placeholder: "What kind of business do you run?", required: true },
      { name: "challenge", label: "Customer challenge", placeholder: "e.g. Few new customers or low repeat visits", kind: "textarea", required: true },
      { name: "product", label: "Product or service", placeholder: "What do you offer?" },
      { name: "audience", label: "Target customers", placeholder: "Who do you want to reach?" },
      { name: "goal", label: "Growth goal", placeholder: "What would you like to improve?" }
    ]
  },
  "business-plan": {
    label: "Business planner",
    title: "Turn an idea into a plan.",
    description: "Build a practical starter plan with goals, resources, actions, and assumptions to check.",
    resultTitle: "Your starter plan from Groq",
    fields: [
      { name: "businessType", label: "Business type", placeholder: "What kind of business?", required: true },
      { name: "idea", label: "Business idea or offer", placeholder: "Describe what you want to sell or provide", kind: "textarea", required: true },
      { name: "location", label: "Location or market", placeholder: "City, region, or online" },
      { name: "budget", label: "Available budget", placeholder: "Amount and currency, if known" },
      { name: "goal", label: "First goal", placeholder: "What would progress look like?" }
    ]
  },
  pricing: {
    label: "Pricing",
    title: "Price with more clarity.",
    description: "Explore costs, margins, and ways to test a price without guessing.",
    resultTitle: "Pricing guidance from Groq",
    fields: [
      { name: "product", label: "Product or service", placeholder: "What are you pricing?", required: true },
      { name: "unitCost", label: "Cost per unit or delivery", placeholder: "Amount and currency, include what you know", required: true },
      { name: "sellingPrice", label: "Current or planned selling price", placeholder: "Optional amount and currency" },
      { name: "monthlyCosts", label: "Other monthly costs", placeholder: "Rent, tools, fees, or other overheads" }
    ]
  }
};
let currentPage = "home";
let profile = {};
let chatMessages = load(STORAGE.chat, []);
let chatError = "";
let quizState = load(STORAGE.quiz, { current: 0, score: 0, answers: [], finished: false, attempts: 0, latestScore: null });
let selectedAnswer = null;
let quizFeedback = null;
let quizReview = false;
let activeTipCategory = "All";
let selectedAiTool = "business-ideas";
let toastTimer;

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
async function api(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
  } catch {
    throw new Error("Cannot reach the app server. Make sure the backend is running and try again.");
  }
  let payload;
  try { payload = await response.json(); } catch { throw new Error("The server returned an unreadable response. Please try again."); }
  if (!response.ok) throw new Error(payload.error || "Something went wrong. Please try again.");
  return payload;
}
function profileReady() { return Boolean(profile.name && profile.type && profile.goal); }
function setPage(page) {
  if (!pageNames[page]) return;
  currentPage = page;
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.page === page));
  pageCrumb.textContent = pageNames[page];
  document.querySelector("#sidebar").classList.remove("open");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function pageHeader(title, subtitle, eyebrow = "YOUR BUSINESS, IN FOCUS") {
  return `<div class="page-heading"><div><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1><p class="subheading">${esc(subtitle)}</p></div></div>`;
}
function metric(label, value, note, icon) {
  return `<div class="metric-card"><span class="metric-icon">${icon}</span><div class="metric-label">${label}</div><div class="metric-value">${esc(value)}</div><div class="metric-foot">${note}</div></div>`;
}
function profileName() { return profile.name || "Your business"; }
function chatErrorMessage() {
  return chatError
    ? `<div class="message"><span class="message-avatar">!</span><div><div class="bubble" role="alert">${esc(chatError)}</div><div class="message-meta">Could not get an answer</div></div></div>`
    : "";
}
function homePage() {
  const conversations = chatMessages.filter((message) => message.role === "user").length;
  const latest = quizState.latestScore === null ? "—" : `${quizState.latestScore}%`;
  const features = [
    ["✦", "AI Business Advice", "Ask real questions and get practical, tailored guidance.", "chat"],
    ["◎", "Marketing", "Create channel-specific ideas and a simple weekly plan.", "marketing"],
    ["↗", "Sales", "Work through low sales, retention, and order value.", "sales"],
    ["◈", "Business Growth", "Turn a business challenge into clear next steps.", "growth"],
    ["♡", "Customer Support", "Improve customer experience and repeat business.", "chat"],
    ["◇", "Business Learning", "Understand what a business does and prepare for the quiz.", "learning"],
    ["✧", "Business Idea Generator", "Explore ideas that fit your interests, skills, and budget.", "tools"],
    ["✎", "Social Content", "Create captions, posts, and a simple content calendar.", "tools"]
  ];
  return `<section class="hero"><div class="hero-content"><div class="hero-kicker"><span class="sparkle">✳</span> YOUR SMALL-BUSINESS SIDEKICK</div><h1>Good ideas grow into great businesses.</h1><p>Your smart AI partner for better business decisions and growth. Get a clear next step, make a plan, and keep moving forward.</p><div class="hero-actions"><button class="btn btn-primary" data-page="chat">✳ &nbsp; Start a conversation</button><button class="btn btn-secondary" data-page="quiz">Take the business quiz&nbsp; →</button><button class="btn btn-secondary" data-page="growth">Explore business tools</button></div></div><div class="hero-art" aria-hidden="true"><div class="hero-art-label"><span>✦</span> SMALL STEPS / BIG MOMENTUM</div><div class="hero-art-frame"><svg class="store-illustration" viewBox="0 0 300 230" role="presentation"><circle cx="238" cy="48" r="28" fill="#ffda70"/><path d="M36 116 138 47l113 69" fill="#dbe4ff" stroke="#263b93" stroke-width="7" stroke-linejoin="round"/><rect x="51" y="106" width="184" height="101" rx="8" fill="#fffefa" stroke="#263b93" stroke-width="4"/><rect x="42" y="95" width="202" height="39" rx="8" fill="#f27861"/><path d="M68 97v35m35-35v35m35-35v35m35-35v35m35-35v35" stroke="#fffefa" stroke-width="4" opacity=".8"/><rect x="67" y="148" width="60" height="59" rx="4" fill="#e8edff" stroke="#3553d7" stroke-width="3"/><path d="M97 149v58M68 177h58" stroke="#3553d7" stroke-width="2"/><rect x="145" y="145" width="48" height="62" rx="5" fill="#ffda70" stroke="#263b93" stroke-width="3"/><circle cx="183" cy="177" r="3" fill="#263b93"/><rect x="184" y="50" width="91" height="60" rx="10" fill="#fffefa" stroke="#d7dced" stroke-width="2"/><text x="195" y="69" fill="#68718b" font-size="9" font-family="DM Sans, sans-serif">PLAN / LEARN / GROW</text><path d="m197 96 16-10 13 5 16-16 17 2" fill="none" stroke="#3553d7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="259" cy="77" r="4" fill="#f27861"/><path d="m35 65 4 9 10 1-7 6 2 10-9-5-8 5 2-10-8-6 10-1z" fill="#ffda70"/></svg><span class="hero-art-sticker">GROW<br>YOUR WAY</span></div></div></section>
  <div class="section-row"><h2>Your workspace</h2><button class="text-link" data-page="dashboard">View dashboard →</button></div>
  <div class="metric-grid">${metric("Business profile", profileReady() ? "Ready" : "Set up", profileReady() ? "Personalized advice is on" : "Add a few details to get started", "◌")}${metric("Chat questions", conversations, "Questions asked in this browser", "◉")}${metric("Quiz attempts", quizState.attempts, "Business knowledge check-ins", "◇")}${metric("Latest quiz score", latest, "Your most recent result", "✦")}</div>
  <div class="section-row"><h2>Tools to move you forward</h2><span class="muted" style="font-size:11px">Pick what you need today</span></div>
  <div class="feature-grid">${features.map(([icon, title, description, page], index) => `<article class="feature-card" data-page="${page}" data-step="${String(index + 1).padStart(2, "0")}" tabindex="0" role="button"><div class="feature-icon">${icon}</div><h3>${title}</h3><p>${description}</p><span class="card-arrow">Explore tool&nbsp; →</span></article>`).join("")}</div>`;
}
function chatPage() {
  const starter = chatMessages.length === 0;
  const messages = chatMessages.map(chatMessageMarkup).join("");
  return `${pageHeader("Your business, meet your new thinking partner.", "Ask naturally. Get clear, practical advice made for your business.", "AI BUSINESS ASSISTANT")}
  <div class="chat-wrap"><div class="chat-head"><span class="bot-avatar">✳</span><div><strong>Brightbiz assistant</strong><small>Here to help you make your next move</small></div><button class="clear-chat" id="clearChat">Clear chat</button></div>
  <div class="chat-messages" id="chatMessages">${starter ? `<div class="message"><span class="message-avatar">✳</span><div><div class="bubble">Hi${profile.name ? `, ${esc(profile.name)}` : ""}! I'm your small-business assistant. Tell me what's on your mind—sales, marketing, pricing, customers, or anything else you're working through.</div><div class="message-meta">Brightbiz</div></div></div>` : messages}${chatErrorMessage()}</div>
  <div class="suggestions">${["How can I increase my sales?", "My customers are not returning.", "Help me price my products"].map((item) => `<button class="suggestion" data-suggestion="${esc(item)}">${esc(item)}</button>`).join("")}</div>
  <div class="chat-input-area"><form id="chatForm" class="chat-form"><textarea id="chatInput" maxlength="2000" placeholder="Ask a business question…" aria-label="Ask a business question"></textarea><button class="send-btn" id="sendChat" aria-label="Send message">↑</button></form><p class="input-hint">Enter to send · Shift + Enter for a new line · Avoid sharing sensitive information</p></div></div>
  <p class="footer-note">AI guidance can make mistakes. Check important business decisions with a qualified professional.</p>`;
}
function profilePage() {
  const fields = [
    ["name", "Business name", "e.g. Sunrise Bakery", "text"],
    ["type", "Business type", "e.g. Bakery, clothing shop, consulting", "text"],
    ["location", "Location", "City, region, or area you serve", "text"],
    ["products", "Products or services", "What do you sell or provide?", "textarea"],
    ["customers", "Target customers", "Who do you most want to reach?", "text"],
    ["size", "Business size", "Solo, 2–5 people, 6–20, or other", "text"],
    ["goal", "Main business goal", "What result matters most right now?", "textarea"]
  ];
  return `${pageHeader("A little about your business.", "A few details help the assistant give advice that fits your situation.", "BUSINESS PROFILE")}
  <div class="card" style="max-width:780px"><div class="card-header"><div><h2>Your business details</h2><p>Saved locally on this device for your project.</p></div><span class="tag">${profileReady() ? "Profile ready" : "Getting started"}</span></div>
  <form id="profileForm"><div class="field-grid">${fields.map(([name, label, placeholder, type]) => `<div class="field ${type === "textarea" ? "full" : ""}"><label for="profile-${name}">${label}</label>${type === "textarea" ? `<textarea id="profile-${name}" name="${name}" maxlength="300" placeholder="${placeholder}">${esc(profile[name] || "")}</textarea>` : `<input id="profile-${name}" name="${name}" maxlength="300" placeholder="${placeholder}" value="${esc(profile[name] || "")}">`}</div>`).join("")}</div><div class="form-actions"><button class="btn btn-primary" type="submit">Save business profile&nbsp; →</button></div></form></div>`;
}
function dashboardPage() {
  const conversations = chatMessages.filter((message) => message.role === "user").length;
  const next = !profileReady() ? ["Complete your business profile", "profile"] : conversations === 0 ? ["Ask your assistant one real business question", "chat"] : quizState.attempts === 0 ? ["Take the 10-question business quiz", "quiz"] : ["Turn your biggest challenge into an action plan", "growth"];
  return `${pageHeader("A snapshot of your progress.", "Your business workspace at a glance.", "DASHBOARD")}
  <div class="metric-grid">${metric("Profile status", profileReady() ? "Complete" : "Not set", profileReady() ? "Advice can use your business details" : "Complete your profile to personalize advice", "◌")}${metric("Chat questions", conversations, "Questions you've asked", "◉")}${metric("Quiz attempts", quizState.attempts, "Completed quizzes", "◇")}${metric("Latest quiz score", quizState.latestScore === null ? "—" : `${quizState.latestScore}%`, "Most recent completed quiz", "✦")}</div>
  <div class="two-col" style="margin-top:17px"><div class="card"><div class="card-header"><div><h2>Your next useful step</h2><p>Small actions make progress easier to see.</p></div></div><button class="feature-card" style="width:100%;text-align:left" data-page="${next[1]}"><div class="feature-icon">↗</div><h3>${esc(next[0])}</h3><p>Open the tool and get started when you're ready.</p><span class="card-arrow">Go to tool&nbsp; →</span></button></div><div class="card"><div class="card-header"><div><h2>Your main goal</h2><p>Saved from your business profile</p></div></div><div class="goal-card"><small>BUSINESS GOAL</small><strong>${esc(profile.goal || "Add a goal to your business profile")}</strong></div><hr class="divider"><button class="text-link" data-page="profile">Edit your profile →</button></div></div>`;
}
const growthChallenges = ["Low sales", "Few customers", "High expenses", "Weak marketing", "Strong competition", "Customer retention", "New business", "Business expansion"];
function growthPage() {
  return `${pageHeader("Turn a challenge into a clear plan.", "Choose what's getting in the way and get focused next steps.", "BUSINESS GROWTH PLANNER")}
  <div class="two-col"><div class="card"><div class="card-header"><div><h2>What would you like to work on?</h2><p>Choose the challenge that feels most relevant today.</p></div></div><form id="growthForm"><div class="field"><label for="growthChallenge">Business challenge</label><select id="growthChallenge" name="challenge">${growthChallenges.map((item) => `<option>${item}</option>`).join("")}</select></div><div class="field" style="margin-top:13px"><label for="growthDetails">Anything else we should know? <span class="muted">(optional)</span></label><textarea id="growthDetails" placeholder="For example: sales fell over the last month…"></textarea></div><div class="form-actions"><button class="btn btn-primary" type="submit">Build my action plan&nbsp; →</button></div></form></div><div class="card"><div class="eyebrow">HOW TO GET THE MOST FROM IT</div><h2>Start small. Learn fast.</h2><p class="subheading">A useful plan focuses on the next step you can measure—not a dozen changes at once.</p><div class="result-box"><h3>01 &nbsp; Be specific</h3><p>Pick the challenge that is costing you the most time, customers, or money.</p></div><div class="result-box"><h3>02 &nbsp; Test an action</h3><p>Try one recommendation on a small scale before committing more resources.</p></div><div class="result-box"><h3>03 &nbsp; Check the result</h3><p>Use a simple measure to decide what to repeat or change.</p></div></div></div><div id="growthResult"></div>`;
}
function marketingPage() {
  const platforms = ["Instagram", "WhatsApp", "Facebook", "YouTube", "Google / Local promotion"];
  return `${pageHeader("Marketing that makes sense for you.", "Get practical content ideas and a focused 7-day plan.", "MARKETING STUDIO")}
  <div class="two-col"><div class="card"><div class="card-header"><div><h2>Set up your campaign</h2><p>Tell us what you offer and who you want to reach.</p></div></div><form id="marketingForm"><div class="field-grid"><div class="field"><label for="marketingType">Business type *</label><input id="marketingType" name="type" required placeholder="e.g. Local bakery" value="${esc(profile.type || "")}"></div><div class="field"><label for="marketingProduct">Product or service *</label><input id="marketingProduct" name="product" required placeholder="e.g. Custom birthday cakes" value="${esc(profile.products || "")}"></div><div class="field"><label for="marketingAudience">Target customers</label><input id="marketingAudience" name="audience" placeholder="e.g. Families nearby" value="${esc(profile.customers || "")}"></div><div class="field"><label for="marketingBudget">Budget</label><input id="marketingBudget" name="budget" placeholder="e.g. $50 per week"></div><div class="field full"><label for="marketingPlatform">Platform</label><select id="marketingPlatform" name="platform">${platforms.map((platform) => `<option>${platform}</option>`).join("")}</select></div></div><div class="form-actions"><button class="btn btn-primary" type="submit">Create marketing plan&nbsp; →</button></div></form></div><div class="card"><div class="eyebrow">A GOOD CAMPAIGN STARTS WITH</div><h2>One clear next step</h2><p class="subheading">Help the right customer understand your offer and know exactly what to do next.</p><div class="result-box"><h3>Know who it's for</h3><p>Speak to a specific group of people and the problem you help them solve.</p></div><div class="result-box"><h3>Make it easy to act</h3><p>Use a simple call to action—message, call, visit, book, or order.</p></div><div class="result-box"><h3>Measure what matters</h3><p>Track real enquiries and sales, not just views or likes.</p></div></div></div><div id="marketingResult"></div>`;
}
function salesPage() {
  const challenges = ["Low sales", "Product not selling", "Customers not returning", "Low order value", "Competition"];
  return `${pageHeader("Make your next sale more likely.", "Choose your sales challenge and get practical ideas to test.", "SALES COACH")}
  <div class="two-col"><div class="card"><div class="card-header"><div><h2>What sales challenge are you facing?</h2><p>Start with the problem you can describe most clearly.</p></div></div><form id="salesForm"><div class="field"><label for="salesChallenge">Sales challenge</label><select id="salesChallenge">${challenges.map((item) => `<option>${item}</option>`).join("")}</select></div><div class="field" style="margin-top:14px"><label for="salesContext">Optional context</label><textarea id="salesContext" placeholder="What are you selling, and what have you noticed?"></textarea></div><div class="form-actions"><button class="btn btn-primary" type="submit">Get recommendations&nbsp; →</button></div></form></div><div class="card"><div class="eyebrow">A SIMPLE SALES CHECK</div><h2>Find the bottleneck</h2><div class="result-box"><h3>Fewer enquiries?</h3><p>Check visibility, audience, and whether your offer is easy to understand.</p></div><div class="result-box"><h3>Enquiries but few orders?</h3><p>Check response time, trust, price clarity, and how easy it is to buy.</p></div><div class="result-box"><h3>Orders but low profit?</h3><p>Review costs, product mix, and whether add-ons create real customer value.</p></div></div></div><div id="salesResult"></div>`;
}
function aiToolField(field) {
  const defaults = {
    businessType: profile.type || "",
    product: profile.products || "",
    audience: profile.customers || ""
  };
  const value = defaults[field.name] || "";
  const required = field.required ? "required" : "";
  const id = `ai-tool-${field.name}`;
  if (field.kind === "select") {
    return `<div class="field"><label for="${id}">${esc(field.label)}${field.required ? " *" : ""}</label><select id="${id}" name="${esc(field.name)}" ${required}>${field.options.map((option) => `<option>${esc(option)}</option>`).join("")}</select></div>`;
  }
  if (field.kind === "textarea") {
    return `<div class="field full"><label for="${id}">${esc(field.label)}${field.required ? " *" : ""}</label><textarea id="${id}" name="${esc(field.name)}" maxlength="500" placeholder="${esc(field.placeholder)}" ${required}>${esc(value)}</textarea></div>`;
  }
  return `<div class="field"><label for="${id}">${esc(field.label)}${field.required ? " *" : ""}</label><input id="${id}" name="${esc(field.name)}" maxlength="500" placeholder="${esc(field.placeholder)}" value="${esc(value)}" ${required}></div>`;
}
function aiToolsPage() {
  const config = AI_TOOLS[selectedAiTool];
  return `${pageHeader("A toolkit for your next big move.", "Choose a tool, share a little context, and get a response generated by Groq AI.", "BRIGHTBIZ TOOLKIT")}
  <div class="ai-tool-switcher" role="tablist" aria-label="Choose an AI business tool">${Object.entries(AI_TOOLS).map(([id, tool]) => `<button type="button" class="${selectedAiTool === id ? "active" : ""}" data-ai-tool="${id}" role="tab" aria-selected="${selectedAiTool === id}">${esc(tool.label)}</button>`).join("")}</div>
  <div class="two-col"><section class="card"><div class="card-header"><div><div class="eyebrow">${esc(config.label.toUpperCase())}</div><h2>${esc(config.title)}</h2><p>${esc(config.description)}</p></div><span class="tag">Groq AI</span></div><form id="aiToolForm" data-tool="${selectedAiTool}"><div class="field-grid">${config.fields.map(aiToolField).join("")}</div><div class="form-actions"><button class="btn btn-primary" type="submit">Generate with AI&nbsp; ✦</button></div></form></section><aside class="card ai-tool-note"><div class="eyebrow">A HELPFUL REMINDER</div><h2>Start with what you know.</h2><p class="subheading">Share only details you're comfortable sending to the AI provider. Estimates are suggestions, not guarantees—check important decisions against your own records and local advice.</p><div class="result-box"><h3>Better context, better fit</h3><p>Business type, customer, offer, and budget details help tailor the generated suggestions.</p></div></aside></div><div id="aiToolResult" aria-live="polite"></div>`;
}
function tipsPage() {
  const categories = ["All", ...new Set(tips.map((tip) => tip.category))];
  const shown = activeTipCategory === "All" ? tips : tips.filter((tip) => tip.category === activeTipCategory);
  return `${pageHeader("Small ideas. Real progress.", "Practical tips for the everyday work of running a business.", "BUSINESS TIPS")}
  <div class="pill-tabs">${categories.map((category) => `<button class="${activeTipCategory === category ? "active" : ""}" data-tip-category="${esc(category)}">${esc(category)}</button>`).join("")}</div><div class="tips-grid">${shown.map((tip) => `<article class="tip-card"><div class="tip-category">${esc(tip.category)}</div><h3>${esc(tip.title)}</h3><p>${esc(tip.text)}</p></article>`).join("")}</div>`;
}
function learningPage() {
  const businessFlow = [
    ["Find a need", "Learn what people need or find difficult. A business begins with a real customer problem or wish."],
    ["Make an offer", "Create a product or service that can help. Work out what is needed to provide it safely and reliably."],
    ["Reach customers", "Explain the offer clearly. Marketing helps people discover it; sales helps them decide and buy."],
    ["Deliver and care", "Provide what you promised, answer questions, and make it easy to get help."],
    ["Check and improve", "Track money, listen to feedback, and make small changes based on what you learn."]
  ];
  return `${pageHeader("Business, made simple.", "Learn what a business does, why it matters to society, and how its key parts work together.", "BUSINESS LEARNING")}
  <section class="card learning-summary"><div class="eyebrow">THE BIG IDEA</div><h2>What is a business?</h2><p class="subheading">A business is a person or team that provides something useful to customers in exchange for money. It organizes time, skills, supplies, and money to meet a need and keep operating.</p><div class="result-box"><h3>A friendly example: a neighborhood bakery</h3><p>A bakery buys ingredients, makes bread people want, tells nearby customers when it is fresh, and sells it. It uses the money from sales to pay for ingredients, wages, rent, and other costs. Money left after all costs is profit. The bakery can use customer feedback to make the next batch or service better.</p></div><div class="result-grid"><div class="result-box"><h3>Revenue</h3><p>All the money a business receives from sales before costs are taken away.</p></div><div class="result-box"><h3>Expenses</h3><p>Money the business spends to make and sell its products or services.</p></div><div class="result-box"><h3>Profit</h3><p>What remains after the business pays its expenses. Revenue and profit are not the same.</p></div><div class="result-box"><h3>Remember</h3><p><strong>Profit = revenue − total expenses.</strong> A healthy business watches both customer value and its costs.</p></div></div></section>
  <div class="section-row"><h2>Why businesses matter to society</h2><span class="muted" style="font-size:11px">Good business creates value beyond a sale</span></div>
  <div class="two-col"><section class="card"><div class="eyebrow">HOW BUSINESSES CAN HELP</div><h2>They help people and communities</h2><ul class="learning-list"><li><strong>Meet everyday needs:</strong> food, clothing, transport, repairs, care, and useful services.</li><li><strong>Create livelihoods:</strong> owners and workers can earn income and build skills.</li><li><strong>Offer choice:</strong> customers can compare different products, services, and ways to solve a problem.</li><li><strong>Support local activity:</strong> businesses buy from suppliers and serve people in their communities.</li><li><strong>Improve over time:</strong> new ideas can make tasks easier, safer, or more convenient.</li></ul></section><aside class="card"><div class="eyebrow">BUSINESS HAS RESPONSIBILITIES, TOO</div><h2>Earn trust while earning income</h2><p class="subheading">A responsible business is honest about what it sells, treats people fairly, protects customer information, follows local rules, and considers waste and the environment. Businesses can help society most when they create value without causing avoidable harm.</p><div class="result-box"><h3>A simple way to think about it</h3><p>Help customers, treat people fairly, cover your costs, and keep learning.</p></div></aside></div>
  <div class="section-row"><h2>How a business works</h2><span class="muted" style="font-size:11px">Five steps—from a customer need to a better offer</span></div>
  <div class="tips-grid learning-flow">${businessFlow.map(([title, text], index) => `<article class="card learning-step"><div class="tip-category">STEP ${index + 1}</div><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`).join("")}</div>
  <div class="section-row"><h2>Study guide for your business quiz</h2><span class="muted" style="font-size:11px">Read the idea, then try the 10 questions</span></div>
  <div class="tips-grid learning-topics">${quizStudyGuide.map((item) => `<article class="card learning-topic"><div class="tip-category">${esc(item.topic)}</div><p>${esc(item.text)}</p></article>`).join("")}</div>
  <section class="card learning-next"><div><div class="eyebrow">YOUR NEXT STEP</div><h2>Ready to check what you learned?</h2><p class="subheading">Take the quiz, review the explanations, and come back to any topic you want to understand better.</p></div><div class="form-actions"><button class="btn btn-primary" data-page="quiz">Take the business quiz&nbsp; →</button><button class="btn btn-secondary" data-page="tips">Browse practical tips</button><button class="btn btn-secondary" data-page="chat">Ask the assistant</button></div></section>`;
}
function quizPage() {
  const current = quizState.current;
  if (quizState.finished) {
    const result = QuizEngine.calculateQuizResult(quizQuestions, quizState.answers);
    return `${pageHeader("Your business knowledge, in focus.", "Review what you know and find a few ideas to take with you.", "BUSINESS QUIZ")}
    <div class="quiz-layout"><div class="card" style="text-align:center"><div class="feature-icon" style="margin:0 auto 13px">✦</div><div class="eyebrow">QUIZ COMPLETE</div><h2 style="font-size:28px">${result.score} / ${quizQuestions.length}</h2><div class="metric-value">${result.percentage}%</div><p class="subheading">${result.message}</p><div class="form-actions" style="justify-content:center"><button class="btn btn-primary" data-quiz="restart">Restart quiz&nbsp; ↻</button><button class="btn btn-secondary" data-quiz="review">Review answers</button><button class="btn btn-secondary" data-page="learning">Study business basics</button><button class="btn btn-secondary" data-page="tips">Business tips</button></div></div>${quizReview ? `<div class="card" style="margin-top:15px"><h2>Answer review</h2>${quizQuestions.map((question, index) => {
      const selected = quizState.answers[index];
      const correct = selected === question.answer;
      return `<div class="answer-review ${correct ? "correct" : "incorrect"}"><strong>${index + 1}. ${esc(question.question)}</strong><br>Your answer: ${selected === undefined ? "Not answered" : esc(question.options[selected])}<br>Correct answer: ${esc(question.options[question.answer])}<br>${esc(question.explanation)}</div>`;
    }).join("")}</div>` : ""}</div>`;
  }
  const resultSoFar = QuizEngine.calculateQuizResult(quizQuestions, quizState.answers || []);
  const feedback = quizFeedback ? `<div class="quiz-feedback ${quizFeedback.correct ? "correct" : "incorrect"}" role="status"><strong>${quizFeedback.correct ? "Correct!" : "Not quite."}</strong><span>${esc(quizQuestions[current].explanation)}</span></div>` : "";
  return `${pageHeader("A quick check-in for your business brain.", "Ten questions. A few useful reminders. No pressure.", "BUSINESS QUIZ")}
  <div class="quiz-layout"><div class="card"><div class="card-header"><div><div class="eyebrow">${esc(quizQuestions[current].topic.toUpperCase())}</div><p>Question ${current + 1} of ${quizQuestions.length}</p></div><span class="tag">${resultSoFar.score} correct so far</span></div><div class="quiz-progress"><span style="width:${((current + 1) / quizQuestions.length) * 100}%"></span></div><div class="quiz-q">${esc(quizQuestions[current].question)}</div><div id="quizOptions">${quizQuestions[current].options.map((option, index) => `<button class="quiz-option ${selectedAnswer === index ? "selected" : ""}" data-answer="${index}">${String.fromCharCode(65 + index)}. &nbsp;${esc(option)}</button>`).join("")}</div><div id="quizFeedback">${feedback}</div><div class="form-actions"><button class="btn btn-primary" id="quizNext" ${selectedAnswer === null ? "disabled" : ""}>${current === quizQuestions.length - 1 ? "See my score" : "Next question"}&nbsp; →</button></div></div><p class="footer-note">Your answers are saved in this browser only.</p></div>`;
}
function render() {
  const pages = { home: homePage, chat: chatPage, profile: profilePage, dashboard: dashboardPage, growth: growthPage, marketing: marketingPage, sales: salesPage, tools: aiToolsPage, learning: learningPage, tips: tipsPage, quiz: quizPage };
  app.innerHTML = pages[currentPage]();
  document.querySelector("#sidebarBusiness").textContent = profileName();
  attachPageHandlers();
  if (currentPage === "chat") scrollChatBottom();
}
function scrollChatBottom() {
  const container = document.querySelector("#chatMessages");
  if (container) container.scrollTop = container.scrollHeight;
}
function renderChatMessages() {
  const container = document.querySelector("#chatMessages");
  if (!container) return;
  container.innerHTML = chatMessages.map(chatMessageMarkup).join("") + chatErrorMessage();
  scrollChatBottom();
}
function chatMessageMarkup(message) {
  const isUser = message.role === "user";
  const sources = !isUser && Array.isArray(message.sources)
    ? [...new Set(message.sources.filter((source) => typeof source === "string"))].slice(0, 4)
    : [];
  return `<div class="message ${isUser ? "user" : ""}"><span class="message-avatar">${isUser ? "B" : "✳"}</span><div><div class="bubble">${esc(message.content)}</div><div class="message-meta">${isUser ? "You" : `Brightbiz${message.mode === "demo" ? " · Demo" : ""}`}</div>${sources.length ? `<div class="message-sources">Guides: ${sources.map(esc).join(" · ")}</div>` : ""}</div></div>`;
}
async function sendChat(text) {
  const input = document.querySelector("#chatInput");
  const question = (text ?? input?.value ?? "").trim();
  if (!question) return showToast("Please type a question first.");
  if (question.length > 2000) return showToast("Please keep your question under 2,000 characters.");
  chatError = "";
  if (input) input.value = "";
  chatMessages.push({ role: "user", content: question });
  save(STORAGE.chat, chatMessages);
  renderChatMessages();
  const send = document.querySelector("#sendChat");
  send.disabled = true;
  const messages = document.querySelector("#chatMessages");
  const loader = document.createElement("div");
  loader.className = "message";
  loader.id = "chatLoader";
  loader.innerHTML = '<span class="message-avatar">✳</span><div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div><div class="message-meta">Thinking…</div></div>';
  messages.appendChild(loader);
  scrollChatBottom();
  try {
    const history = chatMessages.slice(0, -1).slice(-10);
    const result = await api("/api/chat", { method: "POST", body: JSON.stringify({ question, history }) });
    chatMessages.push({ role: "assistant", content: result.answer, mode: result.mode, sources: result.sources });
    save(STORAGE.chat, chatMessages);
    renderChatMessages();
    if (result.notice) showToast(result.notice);
  } catch (error) {
    chatMessages.pop();
    chatMessages.push({ role: "user", content: question });
    chatError = error.message;
    if (input) input.value = question;
    save(STORAGE.chat, chatMessages);
    renderChatMessages();
    showToast(error.message);
  } finally {
    const currentSend = document.querySelector("#sendChat");
    if (currentSend) currentSend.disabled = false;
  }
}
function resultCard(title, value) {
  return `<div class="result-box"><h3>${esc(title)}</h3><p class="answer-output">${esc(value)}</p></div>`;
}
function attachPageHandlers() {
  app.querySelectorAll("[data-page]").forEach((element) => {
    element.addEventListener("click", () => setPage(element.dataset.page));
    if (element.getAttribute("role") === "button") element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setPage(element.dataset.page); }
    });
  });
  document.querySelectorAll("[data-tip-category]").forEach((button) => button.addEventListener("click", () => {
    activeTipCategory = button.dataset.tipCategory;
    render();
  }));
  document.querySelectorAll("[data-ai-tool]").forEach((button) => button.addEventListener("click", () => {
    selectedAiTool = button.dataset.aiTool;
    render();
  }));
  document.querySelectorAll("[data-suggestion]").forEach((button) => button.addEventListener("click", () => sendChat(button.dataset.suggestion)));
  const chatForm = document.querySelector("#chatForm");
  if (chatForm) {
    chatForm.addEventListener("submit", (event) => { event.preventDefault(); sendChat(); });
    document.querySelector("#chatInput").addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendChat(); }
    });
  }
  const clear = document.querySelector("#clearChat");
  if (clear) clear.addEventListener("click", () => {
    chatMessages = [];
    chatError = "";
    save(STORAGE.chat, chatMessages);
    render();
    showToast("Conversation cleared.");
  });
  const profileForm = document.querySelector("#profileForm");
  if (profileForm) profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = profileForm.querySelector("button[type=submit]");
    button.disabled = true;
    const data = Object.fromEntries(new FormData(profileForm).entries());
    try {
      const response = await api("/api/profile", { method: "PUT", body: JSON.stringify(data) });
      profile = response.profile;
      render();
      showToast("Business profile saved.");
    } catch (error) { showToast(error.message); button.disabled = false; }
  });
  const growthForm = document.querySelector("#growthForm");
  if (growthForm) growthForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = growthForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const result = await api("/api/growth", { method: "POST", body: JSON.stringify({
        challenge: document.querySelector("#growthChallenge").value,
        details: document.querySelector("#growthDetails").value
      }) });
      document.querySelector("#growthResult").innerHTML = `<div class="section-row"><h2>Your Groq growth plan</h2><span class="tag">AI generated</span></div><div class="card">${resultCard("Recommended next steps", result.answer)}</div>`;
    } catch (error) {
      document.querySelector("#growthResult").innerHTML = `<div class="notice" role="alert">${esc(error.message)}</div>`;
    }
    finally { button.disabled = false; }
  });
  const aiToolForm = document.querySelector("#aiToolForm");
  if (aiToolForm) aiToolForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = aiToolForm.querySelector("button[type=submit]");
    const resultContainer = document.querySelector("#aiToolResult");
    button.disabled = true;
    button.textContent = "Generating with Groq…";
    resultContainer.innerHTML = '<div class="result-box ai-loading" role="status">Thinking through your business details…</div>';
    try {
      const inputs = Object.fromEntries(new FormData(aiToolForm).entries());
      const result = await api("/api/tools", {
        method: "POST",
        body: JSON.stringify({ tool: selectedAiTool, inputs })
      });
      resultContainer.innerHTML = `<div class="section-row"><h2>${esc(AI_TOOLS[selectedAiTool].resultTitle)}</h2><span class="tag">Groq AI</span></div><div class="card">${resultCard("Your recommendations", result.answer)}</div>`;
      resultContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      resultContainer.innerHTML = `<div class="notice" role="alert">${esc(error.message)}</div>`;
    } finally {
      button.disabled = false;
      button.innerHTML = "Generate with AI&nbsp; ✦";
    }
  });
  const marketingForm = document.querySelector("#marketingForm");
  if (marketingForm) marketingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = marketingForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const result = await api("/api/marketing", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(marketingForm).entries())) });
      document.querySelector("#marketingResult").innerHTML = `<div class="section-row"><h2>Your ${esc(document.querySelector("#marketingPlatform").value)} plan</h2><span class="tag">Groq AI</span></div><div class="card">${resultCard("Marketing recommendations", result.answer)}</div>`;
      document.querySelector("#marketingResult").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      document.querySelector("#marketingResult").innerHTML = `<div class="notice" role="alert">${esc(error.message)}</div>`;
    }
    finally { button.disabled = false; }
  });
  const salesForm = document.querySelector("#salesForm");
  if (salesForm) salesForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = salesForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const result = await api("/api/sales", { method: "POST", body: JSON.stringify({
        challenge: document.querySelector("#salesChallenge").value,
        details: document.querySelector("#salesContext").value
      }) });
      document.querySelector("#salesResult").innerHTML = `<div class="section-row"><h2>Recommendations for ${esc(document.querySelector("#salesChallenge").value.toLowerCase())}</h2><span class="tag">Groq AI</span></div><div class="card">${resultCard("A practical next step", result.answer)}<p class="form-note" style="margin-top:12px">Try one change at a time and compare the results with your recent baseline.</p></div>`;
    } catch (error) {
      document.querySelector("#salesResult").innerHTML = `<div class="notice" role="alert">${esc(error.message)}</div>`;
    }
    finally { button.disabled = false; }
  });
  document.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => {
    selectedAnswer = Number(button.dataset.answer);
    const question = quizQuestions[quizState.current];
    quizFeedback = {
      correct: selectedAnswer === question.answer,
      explanation: question.explanation
    };
    document.querySelectorAll("[data-answer]").forEach((option) => option.classList.toggle("selected", option === button));
    document.querySelector("#quizFeedback").innerHTML = `<div class="quiz-feedback ${quizFeedback.correct ? "correct" : "incorrect"}" role="status"><strong>${quizFeedback.correct ? "Correct!" : "Not quite."}</strong><span>${esc(quizFeedback.explanation)}</span></div>`;
    document.querySelector("#quizNext").disabled = false;
  }));
  const next = document.querySelector("#quizNext");
  if (next) next.addEventListener("click", () => {
    if (selectedAnswer === null || next.disabled) return;
    quizState.answers = quizState.answers || [];
    quizState.answers[quizState.current] = selectedAnswer;
    quizState.score = QuizEngine.calculateQuizResult(quizQuestions, quizState.answers).score;
    if (quizState.current === quizQuestions.length - 1) {
      quizState.finished = true;
      quizState.attempts = (quizState.attempts || 0) + 1;
      quizState.latestScore = Math.round((quizState.score / quizQuestions.length) * 100);
      save(STORAGE.quiz, quizState);
    } else {
      quizState.current++;
      save(STORAGE.quiz, quizState);
    }
    selectedAnswer = null;
    quizFeedback = null;
    render();
  });
  document.querySelectorAll("[data-quiz]").forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.quiz === "review") { quizReview = !quizReview; render(); }
    if (button.dataset.quiz === "restart") {
      quizState = { current: 0, score: 0, answers: [], finished: false, attempts: quizState.attempts || 0, latestScore: quizState.latestScore ?? null };
      quizReview = false;
      selectedAnswer = null;
      quizFeedback = null;
      save(STORAGE.quiz, quizState);
      render();
    }
  }));
}

document.querySelectorAll(".nav-link,[data-page],.brand").forEach((element) => element.addEventListener("click", (event) => {
  const page = element.dataset.page;
  if (page) { event.preventDefault(); setPage(page); }
}));
document.querySelector("#menuToggle").addEventListener("click", () => document.querySelector("#sidebar").classList.toggle("open"));
document.addEventListener("click", (event) => {
  const sidebar = document.querySelector("#sidebar");
  if (window.innerWidth <= 760 && sidebar.classList.contains("open") && !sidebar.contains(event.target) && !event.target.closest("#menuToggle")) sidebar.classList.remove("open");
});
async function start() {
  render();
  try {
    const [profileResult, health] = await Promise.all([api("/api/profile"), api("/api/health")]);
    profile = profileResult.profile || {};
    document.querySelector("#aiStatus").textContent = health.aiConfigured ? "Groq configured" : "Groq key needed";
    render();
  } catch (error) {
    document.querySelector("#aiStatus").textContent = "Offline";
    showToast(error.message);
  }
}
start();
