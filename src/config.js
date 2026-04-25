require('dotenv').config();

module.exports = {
  circle: {
    apiKey: process.env.CIRCLE_API_KEY,
    entitySecret: process.env.CIRCLE_ENTITY_SECRET,
    walletSetId: process.env.CIRCLE_WALLET_SET_ID,
    usdcTokenId: process.env.ARC_USDC_TOKEN_ID,
    network: process.env.ARC_NETWORK || 'ARC-TESTNET',
    baseUrl: 'https://api.circle.com/v1/w3s',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-1.5-flash',
  },
  featherless: {
    apiKey: process.env.FEATHERLESS_API_KEY,
    baseUrl: 'https://api.featherless.ai/v1',
    model: 'meta-llama/Llama-3.1-8B-Instruct',
  },
  pricing: {
    perToken: parseFloat(process.env.PRICE_PER_TOKEN) || 0.000001,
    perAction: parseFloat(process.env.PRICE_PER_ACTION) || 0.0001,
    minPayment: parseFloat(process.env.MIN_PAYMENT_THRESHOLD) || 0.000010,
  },
  port: process.env.PORT || 3000,
};