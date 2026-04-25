const { http, uuidv4 } = require('./client');
const { circle } = require('../config');

// One-time: create the wallet set for NanoMesh agents
async function createWalletSet(name = 'NanoMesh Agents') {
  const { data } = await http.post('/developer/walletSets', {
    idempotencyKey: uuidv4(),
    name,
    entitySecretCiphertext: circle.entitySecret,
  });
  return data.data.walletSet;
}

// Create a wallet for one agent on Arc
async function createAgentWallet(agentName) {
  const { data } = await http.post('/developer/wallets', {
    idempotencyKey: uuidv4(),
    accountType: 'SCA',
    blockchains: [circle.network],
    count: 1,
    walletSetId: circle.walletSetId,
    metadata: [{ name: agentName, refId: `agent-${agentName.toLowerCase()}` }],
  });
  const wallet = data.data.wallets[0];
  console.log(`[wallet] ${agentName} → ${wallet.id} (${wallet.address})`);
  return wallet;
}

// Get USDC balance for a wallet
async function getBalance(walletId) {
  const { data } = await http.get(`/wallets/${walletId}/balances`);
  const usdc = data.data.tokenBalances?.find(b => b.token.id === circle.usdcTokenId);
  return usdc ? parseFloat(usdc.amount) : 0;
}

module.exports = { createWalletSet, createAgentWallet, getBalance };