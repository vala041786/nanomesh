const { GoogleGenerativeAI } = require('@google/generative-ai');
const { gemini } = require('../config');
const { runSpecialist } = require('./specialist');
const { getAgent, getAllAgents, recordEarning } = require('./registry');
const { batchNanopay } = require('../circle/nanopay');
const { getBalance } = require('../circle/wallets');

const genAI = new GoogleGenerativeAI(gemini.apiKey);
const model = genAI.getGenerativeModel({ model: gemini.model });

// Orchestrator's own wallet (set during initRegistry)
let orchestratorWalletId = null;

function setOrchestratorWallet(walletId) {
  orchestratorWalletId = walletId;
}

// Step 1: Gemini decomposes the user's task into typed subtasks
async function decomposeTask(userTask) {
  const prompt = `You are a task orchestrator for an AI agent marketplace.
Break this user request into exactly 3 subtasks: one for research, one for code, one for summary.
Each subtask should be specific and actionable.

User task: "${userTask}"

Respond ONLY with JSON in this format:
{
  "research": "specific research subtask here",
  "code": "specific coding subtask here", 
  "summary": "specific summary subtask here"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  
  // Strip markdown fences if present
  const clean = text.replace(/```json\n?|\n?```/g, '').trim();
  return JSON.parse(clean);
}

// Step 2: Run all specialists in parallel, then pay them
async function orchestrate(userTask, onProgress) {
  const taskId = Date.now().toString();
  
  onProgress?.({ stage: 'decomposing', taskId });
  
  // Gemini breaks the task into subtasks
  const subtasks = await decomposeTask(userTask);
  onProgress?.({ stage: 'subtasks', subtasks, taskId });

  // Check orchestrator balance before running
  const balance = orchestratorWalletId 
    ? await getBalance(orchestratorWalletId)
    : 0;
  onProgress?.({ stage: 'balance_check', balance, taskId });

  // Run all 3 specialist agents in parallel
  const agentTypes = Object.keys(subtasks);
  const results = await Promise.all(
    agentTypes.map(type =>
      runSpecialist({ type, subtask: subtasks[type] })
        .then(result => {
          onProgress?.({ stage: 'agent_complete', type, result, taskId });
          return result;
        })
    )
  );

  // Prepare batch nanopayments for all agents
  const payments = results.map(result => {
    const agent = getAgent(result.type);
    return {
      toAddress: agent.address,
      amountUsdc: result.payment.totalPayment,
      reason: `${result.type} agent — ${result.usage.completionTokens} tokens`,
    };
  });

  // Fire all payments simultaneously on Arc
  let paymentResults = [];
  if (orchestratorWalletId && balance > 0) {
    onProgress?.({ stage: 'paying', payments, taskId });
    paymentResults = await batchNanopay(orchestratorWalletId, payments);
    
    // Record earnings in registry
    results.forEach(result => {
      recordEarning(result.type, result.usage.completionTokens, result.payment.totalPayment);
    });
  }

  const totalUsdc = results.reduce((sum, r) => sum + r.payment.totalPayment, 0);
  const totalTokens = results.reduce((sum, r) => sum + r.usage.completionTokens, 0);

  onProgress?.({ stage: 'done', totalUsdc, totalTokens, taskId });

  return {
    taskId,
    userTask,
    subtasks,
    results: results.map(r => ({ type: r.type, result: r.result, usage: r.usage, payment: r.payment })),
    payments: paymentResults,
    agentEarnings: getAllAgents(),
    totals: { usdc: totalUsdc, tokens: totalTokens },
  };
}

module.exports = { orchestrate, setOrchestratorWallet };