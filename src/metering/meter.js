// Lightweight in-memory usage tracker — extend with Redis for production
const sessions = new Map();

function startSession(taskId) {
  sessions.set(taskId, {
    startTime: Date.now(),
    agents: {},
    totalTokens: 0,
    totalUsdc: 0,
  });
}

function recordUsage(taskId, agentType, tokens, usdc) {
  const session = sessions.get(taskId);
  if (!session) return;
  
  if (!session.agents[agentType]) {
    session.agents[agentType] = { tokens: 0, usdc: 0 };
  }
  session.agents[agentType].tokens += tokens;
  session.agents[agentType].usdc += usdc;
  session.totalTokens += tokens;
  session.totalUsdc += usdc;
}

function getSession(taskId) {
  return sessions.get(taskId) || null;
}

function getAllSessions() {
  return Object.fromEntries(sessions);
}

// Compute price for a given token count
function price(tokens, pricePerToken = 0.000001) {
  return +(tokens * pricePerToken).toFixed(8);
}

module.exports = { startSession, recordUsage, getSession, getAllSessions, price };