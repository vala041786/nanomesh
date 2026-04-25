const OpenAI = require('openai');
const { featherless, pricing } = require('../config');

const client = new OpenAI({
  apiKey: featherless.apiKey,
  baseURL: featherless.baseUrl,
});

// Specialist prompts: each agent has a focused capability
const SYSTEM_PROMPTS = {
  research: 'You are a research specialist. Given a topic, provide accurate, concise research findings with key facts. Be specific and thorough.',
  code: 'You are a code specialist. Write clean, working code with brief explanations. Use comments for clarity.',
  summary: 'You are a summary specialist. Distill complex information into clear, actionable summaries. Use bullet points when helpful.',
};

async function runSpecialist({ type, subtask }) {
  const startTime = Date.now();

  const response = await client.chat.completions.create({
    model: featherless.model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS.research },
      { role: 'user', content: subtask },
    ],
    max_tokens: 512,
    temperature: 0.7,
  });

  const choice = response.choices[0];
  const usage = response.usage;
  const latencyMs = Date.now() - startTime;

  // Calculate payment due for this work
  const tokenPayment = usage.completion_tokens * pricing.perToken;
  const actionPayment = pricing.perAction; // +flat fee per task execution
  const totalPayment = tokenPayment + actionPayment;

  return {
    type,
    result: choice.message.content,
    usage: {
      promptTokens: usage.prompt_tokens,
      completionTokens: usage.completion_tokens,
      totalTokens: usage.total_tokens,
    },
    payment: {
      tokenPayment,
      actionPayment,
      totalPayment,
    },
    latencyMs,
  };
}

module.exports = { runSpecialist };