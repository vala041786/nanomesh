const { createAgentWallet } = require('../circle/wallets');

// In-memory registry: agentName → { walletId, address, tokensEarned, usdcEarned }
const registry = {};

const SPECIALIST_TYPES = ['research', 'code', 'summary'];

async function initRegistry() {
  console.log('[registry] creating agent wallets on Arc...');
  for (const type of SPECIALIST_TYPES) {
    const wallet = await createAgentWallet(`NanoMesh-${type}`);
    registry[type] = {
      walletId: wallet.id,
      address: wallet.address,
      tokensEarned: 0,
      usdcEarned: 0,
      tasksCompleted: 0,
    };
  }
  console.log('[registry] all agents ready:', Object.keys(registry));
  return registry;
}

function getAgent(type) { return registry[type]; }
function getAllAgents() { return registry; }

function recordEarning(type, tokens, usdc) {
  if (!registry[type]) return;
  registry[type].tokensEarned += tokens;
  registry[type].usdcEarned += usdc;
  registry[type].tasksCompleted += 1;
}

module.exports = { initRegistry, getAgent, getAllAgents, recordEarning };