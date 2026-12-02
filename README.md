# AI Small Business Assistant

## Project objective

This college-level web application helps small-business owners think through everyday decisions. It combines a secure Groq-powered AI assistant with focused business tools, learning tips, and a knowledge quiz.

## Main features

- Natural-language business chat with follow-up context and the saved Business Profile.
- Retrieval-augmented chat (RAG): built-in small-business guides are chunked, embedded locally, and searched for relevant context before Groq generates an answer. Used guide titles appear below the answer.
- Backend checks that chat questions are business-related and politely redirects unrelated questions.
- AI-generated growth plans, marketing strategies, sales recommendations, and six tools in the AI Toolkit:
  - Business idea generator.
  - Marketing assistant.
  - Social-media content generator.
  - Customer growth assistant.
  - Business planner.
  - Pricing assistant.
- Marketing support for Instagram, WhatsApp, Facebook, YouTube, and Google/Local promotion.
- Ten-question business quiz with answer feedback, explanations, score, percentage, review, and restart.
- A separate Business Learning page explains what businesses do, how they work, how they can help society, and the key ideas covered by the quiz.
- Dashboard with profile status, question count, quiz attempts, latest score, and next action.
- Responsive interface, keyboard navigation, and reduced-motion support.
- Chat and quiz progress saved in browser local storage; business profile saved locally by the backend.

## Technologies

- **Frontend:** HTML, CSS, and vanilla JavaScript.
- **Backend:** Node.js 18+ built-in HTTP server and Fetch API.
- **AI:** Groq Chat Completions API, called only from the backend.
- **Local semantic search:** Transformers.js with a quantized MiniLM sentence-embedding model; question and guide embeddings are calculated on this computer, then combined with keyword matching to rank guide chunks.
- **Storage:** Browser local storage for chat and quiz progress; `backend/data/business-profile.json` for the business profile.
- **Tests:** Node.js built-in test runner.

## Project structure

```text
.
├── .env                  # Private local Groq settings; never commit this file
├── .env.example          # Safe configuration template
├── .gitignore
├── README.md
├── brand-logo.svg        # Original Brightbiz storefront mark and browser icon
├── index.html            # Application shell and navigation
├── styles.css            # Responsive layout and base styles
├── theme.css             # Custom visual theme and component styles
├── app.js                # Frontend pages, API calls, chat, learning guide, and quiz
├── quiz-engine.js        # Shared quiz scoring and performance messages
├── package.json
├── package-lock.json
└── backend/
    ├── assistant.js      # Business-question checks and AI instructions
    ├── assistant.test.js # Existing assistant behavior tests
    ├── embeddings.js     # Local sentence embeddings
    ├── groq.js           # Secure Groq client, model verification, and errors
    ├── knowledge-base.js # Built-in small-business guides and chunking
    ├── quiz.test.js      # Quiz score and performance tests
    ├── retriever.js      # Vector index and cosine-similarity search
    ├── retriever.test.js # Chunking and retrieval tests
    ├── server.js         # API routes and static web server
    ├── server.test.js    # API, configuration, and error handling tests
    └── data/             # Created as needed for the local business profile
```

## Requirements and setup

1. Install [Node.js 18 or newer](https://nodejs.org/). npm is included.
2. Open a terminal in this project folder.
3. In the project folder, install the project dependencies:

   ```powershell
   npm.cmd install
   ```

4. The local `.env` file is already configured for this project. The API key remains on this computer and is not included in the repository. If setting up a separate copy, copy `.env.example` to `.env`, then set `GROQ_API_KEY` to your own Groq API key.
5. Keep `.env` private. `.gitignore` excludes it. Do not paste the key into frontend files, screenshots, or public repositories.

Example configuration (the example file contains placeholders only):

```dotenv
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
PORT=3000
CORS_ORIGIN=http://localhost:3000
```

The backend checks that the configured model is available from the Groq account before using it. It reports missing or rejected keys, unsupported models, rate limits, timeouts, and network failures with clear messages. It does not expose the key or replace failed AI calls with fabricated AI answers.

## Run the application

Start the backend (it also serves the frontend):

```powershell
npm.cmd start
```

Open [http://localhost:3000](http://localhost:3000) in a browser. The first business chat request downloads and caches the sentence-embedding model from Hugging Face; keep an internet connection for that first use. Later retrieval runs locally. Use `Ctrl+C` in the terminal to stop the server. For development with automatic backend restarts, run `npm.cmd run dev`.

## Try the chatbot

1. Open **Business profile** and add your business details to personalize responses.
2. Open **AI assistant**, enter a business question, and select Send.
3. Ask a follow-up question in the same conversation to provide context.
4. Use **Clear chat** to remove the locally saved conversation.

Some test questions:

- How can I increase my sales?
- My bakery sales are low. What should I do?
- How can I get more customers from Instagram?
- Give me a 7-day marketing plan for my clothing shop.
- How should I price my products?
- My customers are not returning. What should I do?
- How can I reduce unnecessary expenses?
- How can I compete with nearby businesses?
- How can I improve customer service?
- What should I do if my sales suddenly decrease?

The backend rejects empty questions, redirects unrelated questions, locally retrieves relevant guide passages for business questions, then sends the question, conversation context, retrieved passages, and available Business Profile details to Groq. The question embedding is computed locally; Groq still receives the prompt to generate the answer. Never include passwords, payment details, or other sensitive information in a prompt.

## Try the AI Toolkit

Open **AI toolkit**, choose a tool, complete the required fields, and select **Generate with AI**. Each tool makes a live backend request to Groq; if Groq is unavailable or the key is not configured, the page displays a friendly error instead of presenting a made-up answer as AI output.

## Try the quiz

1. For a study guide, open **Business learning** and read the business basics and ten quiz topics.
2. Open **Business quiz**.
3. Select one option and read the correctness feedback and explanation.
4. Select **Next question** to continue. Each question can award at most one point.
5. At the end, view the score and percentage, use **Review answers**, or select **Restart quiz**. The results page links back to the learning guide.

The performance bands are: 80–100% Excellent, 60–79% Good job, 40–59% Keep learning, and below 40% Review the Business Tips and try again.

## Run the tests

```powershell
npm.cmd test
```

The test suite covers the existing question relevance cases, quiz scoring and score bands, guide chunking and retrieval, chat context and source handling, health and static routes, profile-aware chat, business-question validation, AI tools, Groq configuration, and safe handling of provider and network errors. Provider calls in automated tests are mocked; they do not send your key or test questions to Groq.

## Troubleshooting

- **The page does not open:** Check that `npm.cmd start` is still running and visit `http://localhost:3000`.
- **Port 3000 is already in use:** Change `PORT` in `.env`, restart the server, and open the matching localhost port.
- **Groq key needed:** Confirm `GROQ_API_KEY` exists in the root `.env` file and restart the backend. Do not share the key in chat or screenshots.
- **Groq rejected the configured API key:** The key may be invalid, expired, or inactive. Update it privately in `.env`, then restart the backend.
- **Model unavailable:** Check `GROQ_MODEL` against the models available to your Groq account.
- **Rate limited or timed out:** Wait and retry. The assistant does not substitute a fabricated AI answer when the provider fails.
- **Profile will not save:** Check that the backend can write to the project folder. The profile file is created automatically.
- **Run tests:** Ensure Node.js 18 or newer is installed, then run `npm.cmd test` from the project folder.

## Privacy and professional advice

The local profile is stored in a project JSON file. Chat history and quiz progress stay in the current browser's local storage. The embedding model and vector search run locally; relevant questions, retrieved passages, profile context, and conversation history are sent to Groq for AI responses. Avoid entering sensitive personal or financial data. AI responses can be incomplete or incorrect; consult a qualified professional for legal, tax, investment, or other professional matters.

## Future enhancements

- Add optional user accounts and protected cloud storage.
- Add charts for sales, enquiries, and marketing performance.
- Add more regional languages and automated accessibility checks.
- Add opt-in integrations with business systems.
#   a i - s m a l l - b u s s i n e s s - a s s i s t a n t  
 