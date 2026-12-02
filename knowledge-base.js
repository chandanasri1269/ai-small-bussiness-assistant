const BUSINESS_GUIDES = [
  {
    id: "business-foundations",
    title: "What a business is and why it matters",
    text: "A business is a person or team that provides a useful product or service to customers and organizes skills, time, supplies, and money to do it. Revenue is money received from sales before costs. Expenses are the costs of operating. Profit is what remains after total expenses are paid; revenue is not the same as profit. Businesses can help society by meeting everyday needs, creating ways for people to earn income and learn skills, offering choice, supporting suppliers and local communities, and developing useful ideas. Responsible businesses also aim to treat people fairly, offer honest information, protect customers, follow local rules, and reduce avoidable harm. A simple business cycle is: learn a customer need, make an offer, reach customers, deliver reliably, track money and feedback, then improve."
  },
  {
    id: "sales-diagnosis",
    title: "Diagnosing a sales slowdown",
    text: "When sales fall, separate the funnel into visitors or enquiries, conversion to purchase, and average order value. Compare each measure with the same weekday or period before the decline. Ask recent buyers and people who did not buy what influenced their choice. Check whether hours, stock, response times, checkout, or booking steps changed. Test one improvement at a time and review enquiries, orders, and gross profit after one or two weeks."
  },
  {
    id: "marketing-basics",
    title: "Practical small-business marketing",
    text: "Choose a specific customer group and explain what you offer, who it helps, and how to buy. Start with one channel customers already use instead of spreading a small budget across every platform. Use useful demonstrations, clear product details, customer-approved reviews, and a direct next step. Track enquiries, purchases, and cost per result. Keep an offer only when its added sales cover its costs."
  },
  {
    id: "social-and-local",
    title: "Social media and local discovery",
    text: "On Instagram, Facebook, and other social channels, keep business profiles accurate: location or service area, opening hours, contact details, prices or price ranges where useful, and ordering instructions. Use location tags and specific search terms naturally. Post useful content such as product demonstrations, answers to common questions, new items, and behind-the-scenes work. Ask permission before sharing customer images or reviews. Reply to genuine questions promptly and track profile visits, messages, bookings, and sales."
  },
  {
    id: "pricing-fundamentals",
    title: "Pricing and product costs",
    text: "Calculate the full cost of a sale: materials or wholesale cost, packaging, labour, payment fees, delivery, returns, and a reasonable share of overhead. Gross margin percentage equals (selling price minus unit cost) divided by selling price. For a target gross margin, a starting price is unit cost divided by (1 minus the target margin as a decimal). Compare similar offers, but do not copy a competitor price that fails to cover your costs. Test prices and monitor conversion and gross profit; local taxes and rules need qualified advice."
  },
  {
    id: "customer-retention",
    title: "Customer retention and repeat purchases",
    text: "Find out why customers do not return by asking a short, respectful question and reviewing repeat-purchase data. Fix recurring product, service, convenience, or communication problems before adding a discount. Make the next purchase easy with reliable quality, clear reorder or booking steps, helpful reminders, and a simple loyalty benefit that the business can afford. Send promotional messages only with appropriate permission. Compare repeat orders over a consistent period."
  },
  {
    id: "expense-control",
    title: "Reviewing expenses and protecting cash",
    text: "Review recent transactions and group costs into fixed, variable, and one-off expenses. Look for unused subscriptions, avoidable fees, damaged or expired stock, and purchases that do not support customer value. Compare equivalent supplier quotes and terms before changing vendors. Forecast cash coming in and bills due, and keep records current. Avoid cutting spending that protects safety, quality, legal compliance, or profitable sales. Ask an accountant about tax and reporting decisions."
  },
  {
    id: "customer-service",
    title: "Reliable customer service",
    text: "Set a response-time expectation that the business can meet and explain the next step clearly. When a customer raises a problem, listen, summarize the issue, agree on a practical remedy and timeframe, and follow up. Make contact, returns, booking, and ordering instructions easy to find. Record repeated complaints so the underlying cause can be fixed. Ask customers for feedback without pressuring them and use it to improve the service."
  },
  {
    id: "business-validation",
    title: "Testing a new business idea",
    text: "Before making a large investment, define the customer, the problem, and the simplest version of the offer. Speak with potential customers and ask about their current behavior rather than only whether they like the idea. Estimate startup and ongoing costs, then run a small legal, safe, low-cost test such as a limited pre-order, sample, or pilot. Record actual interest, purchases, costs, and operational challenges. Use the results to refine or stop the idea before committing more money."
  },
  {
    id: "business-planning",
    title: "Simple business planning and goals",
    text: "A useful short plan states the target customer, their need, the product or service, how customers will find and buy it, and the main costs and risks. Choose one near-term goal that is measurable and has a deadline. Break it into weekly actions with an owner and a measure, such as qualified enquiries, conversion rate, repeat purchases, gross margin, or cash balance. Review results regularly and adjust the plan based on evidence rather than assumptions."
  },
  {
    id: "competition-and-growth",
    title: "Competing and growing sustainably",
    text: "Compete through a distinct customer benefit such as convenience, expertise, selection, service, speed, or a clear niche instead of automatically lowering prices. Ask customers why they choose the business and compare public offers and service steps. For expansion, validate demand, cash flow, staffing, stock, and delivery capacity first. Test a small version of the new offer or location and measure profitable demand before scaling. Growth is not successful if added revenue is outweighed by added costs or service problems."
  }
];

function chunkDocument(document, { maxChars = 700, overlapChars = 100 } = {}) {
  if (!document || typeof document.id !== "string" || typeof document.title !== "string" || typeof document.text !== "string") {
    throw new TypeError("Each knowledge document must include an id, title, and text.");
  }
  if (!Number.isInteger(maxChars) || maxChars < 100 || !Number.isInteger(overlapChars) || overlapChars < 0 || overlapChars >= maxChars) {
    throw new RangeError("Chunk size must be at least 100 characters and larger than its overlap.");
  }

  const text = document.text.replace(/\s+/g, " ").trim();
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);
    if (end < text.length) {
      const sentenceBoundary = Math.max(
        text.lastIndexOf(". ", end),
        text.lastIndexOf("? ", end),
        text.lastIndexOf("! ", end)
      );
      const wordBoundary = text.lastIndexOf(" ", end);
      const preferredBoundary = sentenceBoundary >= start + maxChars * 0.6
        ? sentenceBoundary + 1
        : wordBoundary;
      if (preferredBoundary > start) end = preferredBoundary;
    }

    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push({
      id: `${document.id}-${chunks.length + 1}`,
      documentId: document.id,
      title: document.title,
      text: chunk
    });
    if (end >= text.length) break;

    const overlapStart = Math.max(start + 1, end - overlapChars);
    const previousWordBoundary = text.lastIndexOf(" ", overlapStart);
    start = previousWordBoundary >= start ? previousWordBoundary + 1 : overlapStart;
  }
  return chunks;
}

function chunkDocuments(documents = BUSINESS_GUIDES, options) {
  return documents.flatMap((document) => chunkDocument(document, options));
}

module.exports = { BUSINESS_GUIDES, chunkDocument, chunkDocuments };
